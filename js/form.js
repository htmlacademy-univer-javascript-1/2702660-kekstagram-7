import { initImageEditor, resetEditor, updateImagePreview } from './image-editor.js';
import { sendData } from './api.js';
import { isEscapeKey } from './util.js';

const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;
const SUBMIT_BUTTON_TEXT = 'Опубликовать';
const SUBMITTING_BUTTON_TEXT = 'Отправляю...';

const formElement = document.querySelector('.img-upload__form');
const fileInputElement = document.querySelector('.img-upload__input');
const overlayElement = document.querySelector('.img-upload__overlay');
const cancelButtonElement = document.querySelector('.img-upload__cancel');
const hashtagsInputElement = document.querySelector('.text__hashtags');
const commentInputElement = document.querySelector('.text__description');
const submitButtonElement = document.querySelector('.img-upload__submit');
const successTemplateElement = document.querySelector('#success').content.querySelector('.success');
const errorTemplateElement = document.querySelector('#error').content.querySelector('.error');

let currentMessageElement = null;
let formKeydownController = null;

const pristine = new Pristine(formElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const isHashtagValid = (hashtag) => HASHTAG_PATTERN.test(hashtag);

const validateHashtags = (value) => {
  if (value.trim() === '') {
    return true;
  }

  const hashtags = value.trim().split(/\s+/);
  const uniqueHashtags = new Set();

  if (hashtags.length > MAX_HASHTAGS_COUNT) {
    return false;
  }

  for (const hashtag of hashtags) {
    if (!isHashtagValid(hashtag) || hashtag.length > MAX_HASHTAG_LENGTH) {
      return false;
    }

    const lowerHashtag = hashtag.toLowerCase();
    if (uniqueHashtags.has(lowerHashtag)) {
      return false;
    }
    uniqueHashtags.add(lowerHashtag);
  }

  return true;
};

const getHashtagsErrorMessage = (value) => {
  if (value.trim() === '') {
    return '';
  }

  const hashtags = value.trim().split(/\s+/);

  if (hashtags.length > MAX_HASHTAGS_COUNT) {
    return `Нельзя указать больше ${MAX_HASHTAGS_COUNT} хэш-тегов`;
  }

  for (const hashtag of hashtags) {
    if (hashtag === '#') {
      return 'Хэш-тег не может состоять только из одной решётки';
    }
    if (!hashtag.startsWith('#')) {
      return 'Хэш-тег должен начинаться с символа #';
    }
    if (hashtag.length > MAX_HASHTAG_LENGTH) {
      return `Максимальная длина одного хэш-тега ${MAX_HASHTAG_LENGTH} символов, включая решётку`;
    }
    if (!HASHTAG_PATTERN.test(hashtag)) {
      return 'После решётки должны быть только буквы и числа';
    }
  }

  const lowerHashtags = hashtags.map((hashtag) => hashtag.toLowerCase());
  const uniqueCount = new Set(lowerHashtags).size;
  if (uniqueCount !== hashtags.length) {
    return 'Один и тот же хэш-тег не может быть использован дважды';
  }

  return '';
};

const validateComment = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(hashtagsInputElement, validateHashtags, getHashtagsErrorMessage);
pristine.addValidator(commentInputElement, validateComment, `Длина комментария не может составлять больше ${MAX_COMMENT_LENGTH} символов`);

const showMessage = (templateId) => {
  const messageTemplate = templateId === 'success' ? successTemplateElement : errorTemplateElement;
  const messageElement = messageTemplate.cloneNode(true);
  const messageController = new AbortController();
  currentMessageElement = messageElement;
  messageElement.style.zIndex = '1000';
  document.body.append(messageElement);

  const removeMessage = () => {
    messageElement.remove();
    currentMessageElement = null;
    messageController.abort();
  };

  const onMessageClick = (evt) => {
    const isClickOnInner = evt.target.closest(`.${templateId}__inner`);
    const isClickOnButton = evt.target.classList.contains(`${templateId}__button`);

    if (!isClickOnInner || isClickOnButton) {
      removeMessage();
    }
  };

  const onMessageKeydown = (evt) => {
    if (isEscapeKey(evt)) {
      evt.stopPropagation();
      removeMessage();
    }
  };

  document.addEventListener('click', onMessageClick, {signal: messageController.signal});
  document.addEventListener('keydown', onMessageKeydown, {signal: messageController.signal});
};

const closeForm = () => {
  overlayElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (formKeydownController) {
    formKeydownController.abort();
    formKeydownController = null;
  }

  formElement.reset();
  fileInputElement.value = '';
  pristine.reset();
  resetEditor();
};

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    if (currentMessageElement) {
      return;
    }
    evt.preventDefault();
    closeForm();
  }
};

const openForm = () => {
  overlayElement.classList.remove('hidden');
  document.body.classList.add('modal-open');
  formKeydownController = new AbortController();
  document.addEventListener('keydown', onDocumentKeydown, {signal: formKeydownController.signal});
};

const onTextFieldKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.stopPropagation();
  }
};

const onFileInputChange = () => {
  const file = fileInputElement.files[0];

  if (file) {
    const imageUrl = URL.createObjectURL(file);
    updateImagePreview(imageUrl);
  }

  openForm();
};

const onCancelButtonClick = () => {
  closeForm();
};

const blockSubmitButton = () => {
  submitButtonElement.disabled = true;
  submitButtonElement.textContent = SUBMITTING_BUTTON_TEXT;
};

const unblockSubmitButton = () => {
  submitButtonElement.disabled = false;
  submitButtonElement.textContent = SUBMIT_BUTTON_TEXT;
};

const onFormSubmit = (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  blockSubmitButton();

  sendData(new FormData(formElement))
    .then(() => {
      closeForm();
      showMessage('success');
    })
    .catch(() => {
      showMessage('error');
    })
    .finally(() => {
      unblockSubmitButton();
    });
};

const initForm = () => {
  formElement.method = 'post';
  formElement.enctype = 'multipart/form-data';
  formElement.action = 'https://32.javascript.htmlacademy.pro/kekstagram';

  fileInputElement.addEventListener('change', onFileInputChange);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
  formElement.addEventListener('submit', onFormSubmit);

  hashtagsInputElement.addEventListener('keydown', onTextFieldKeydown);
  commentInputElement.addEventListener('keydown', onTextFieldKeydown);

  initImageEditor();
};

initForm();
