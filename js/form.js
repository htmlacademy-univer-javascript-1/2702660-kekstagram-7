import { initImageEditor, resetEditor } from './image-editor.js';
import { sendData } from './api.js';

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
const bodyElement = document.querySelector('body');

const pristine = new Pristine(formElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

function isHashtagValid(hashtag) {
  return HASHTAG_PATTERN.test(hashtag);
}

function validateHashtags(value) {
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
}

function getHashtagsErrorMessage(value) {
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
}

function validateComment(value) {
  return value.length <= MAX_COMMENT_LENGTH;
}

pristine.addValidator(hashtagsInputElement, validateHashtags, getHashtagsErrorMessage);
pristine.addValidator(commentInputElement, validateComment, `Длина комментария не может составлять больше ${MAX_COMMENT_LENGTH} символов`);

function showMessage(templateId) {
  const messageTemplate = document.querySelector(`#${templateId}`).content.querySelector(`.${templateId}`);
  const messageElement = messageTemplate.cloneNode(true);
  messageElement.style.zIndex = '1000';
  document.body.append(messageElement);

  function onMessageClick(evt) {
    if (evt.target === messageElement || evt.target.classList.contains(`${templateId}__button`)) {
      removeMessage();
    }
  }

  function onMessageKeydown(evt) {
    if (evt.key === 'Escape') {
      removeMessage();
    }
  }

  function removeMessage() {
    messageElement.remove();
    document.removeEventListener('click', onMessageClick);
    document.removeEventListener('keydown', onMessageKeydown);
  }

  document.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onMessageKeydown);
}

function openForm() {
  overlayElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
}

function closeForm() {
  overlayElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  formElement.reset();
  fileInputElement.value = '';
  pristine.reset();
  resetEditor();
}

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape') {
    if (document.querySelector('.error') || document.querySelector('.success')) {
      return;
    }
    evt.preventDefault();
    closeForm();
  }
}

function onTextFieldKeydown(evt) {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
}

function onFileInputChange() {
  const file = fileInputElement.files[0];

  if (file) {
    const imageUrl = URL.createObjectURL(file);
    const previewImageElement = document.querySelector('.img-upload__preview img');
    const effectsPreviewsElements = document.querySelectorAll('.effects__preview');

    previewImageElement.src = imageUrl;

    effectsPreviewsElements.forEach((preview) => {
      preview.style.backgroundImage = `url(${imageUrl})`;
    });
  }

  openForm();
}

function onCancelButtonClick() {
  closeForm();
}

function blockSubmitButton() {
  submitButtonElement.disabled = true;
  submitButtonElement.textContent = SUBMITTING_BUTTON_TEXT;
}

function unblockSubmitButton() {
  submitButtonElement.disabled = false;
  submitButtonElement.textContent = SUBMIT_BUTTON_TEXT;
}

function onFormSubmit(evt) {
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
}

function initForm() {
  formElement.method = 'post';
  formElement.enctype = 'multipart/form-data';
  formElement.action = 'https://32.javascript.htmlacademy.pro/kekstagram';

  fileInputElement.addEventListener('change', onFileInputChange);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
  formElement.addEventListener('submit', onFormSubmit);

  hashtagsInputElement.addEventListener('keydown', onTextFieldKeydown);
  commentInputElement.addEventListener('keydown', onTextFieldKeydown);

  initImageEditor();
}

initForm();
