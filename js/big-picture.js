import { isEscapeKey } from './util.js';

const COMMENTS_PER_PORTION = 5;

const bigPictureElement = document.querySelector('.big-picture');
const bigPictureImageElement = document.querySelector('.big-picture__img img');
const likesCountElement = document.querySelector('.likes-count');
const socialCaptionElement = document.querySelector('.social__caption');
const commentsListElement = document.querySelector('.social__comments');
const commentCountElement = document.querySelector('.social__comment-count');
const commentsShownCountElement = document.querySelector('.social__comment-shown-count');
const commentsTotalCountElement = document.querySelector('.social__comment-total-count');
const commentsLoaderElement = document.querySelector('.comments-loader');
const cancelButtonElement = document.querySelector('.big-picture__cancel');

let commentsShown = 0;
let currentComments = [];
let bigPictureController = null;

const createCommentElement = (comment) => {
  const commentElement = document.createElement('li');
  commentElement.classList.add('social__comment');

  const avatarElement = document.createElement('img');
  avatarElement.classList.add('social__picture');
  avatarElement.src = comment.avatar;
  avatarElement.alt = comment.name;
  avatarElement.width = 35;
  avatarElement.height = 35;

  const textElement = document.createElement('p');
  textElement.classList.add('social__text');
  textElement.textContent = comment.message;

  commentElement.append(avatarElement);
  commentElement.append(textElement);

  return commentElement;
};

const renderCommentsPortion = () => {
  const fragment = document.createDocumentFragment();
  const nextPortionEnd = Math.min(commentsShown + COMMENTS_PER_PORTION, currentComments.length);
  const commentsToRender = currentComments.slice(commentsShown, nextPortionEnd);

  commentsToRender.forEach((comment) => {
    const commentElement = createCommentElement(comment);
    fragment.append(commentElement);
  });

  commentsListElement.append(fragment);
  commentsShown = nextPortionEnd;

  commentsShownCountElement.textContent = commentsShown;
  commentsTotalCountElement.textContent = currentComments.length;

  if (commentsShown >= currentComments.length) {
    commentsLoaderElement.classList.add('hidden');
  } else {
    commentsLoaderElement.classList.remove('hidden');
  }
};

const onCommentsLoaderClick = () => {
  renderCommentsPortion();
};

const closeBigPicture = () => {
  bigPictureElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (bigPictureController) {
    bigPictureController.abort();
    bigPictureController = null;
  }
};

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
};

const openBigPicture = (photo) => {
  bigPictureImageElement.src = photo.url;
  bigPictureImageElement.alt = photo.description;
  likesCountElement.textContent = photo.likes;
  socialCaptionElement.textContent = photo.description;

  currentComments = photo.comments;
  commentsShown = 0;
  commentsListElement.innerHTML = '';

  commentCountElement.classList.remove('hidden');
  commentsLoaderElement.classList.remove('hidden');

  renderCommentsPortion();

  bigPictureElement.classList.remove('hidden');
  document.body.classList.add('modal-open');

  bigPictureController = new AbortController();
  document.addEventListener('keydown', onDocumentKeydown, {signal: bigPictureController.signal});
  commentsLoaderElement.addEventListener('click', onCommentsLoaderClick, {signal: bigPictureController.signal});
};

cancelButtonElement.addEventListener('click', () => {
  closeBigPicture();
});

export { openBigPicture };
