import { openBigPicture } from './big-picture.js';

const pictureTemplate = document
  .querySelector('#picture')
  .content
  .querySelector('.picture');

const picturesContainer = document.querySelector('.pictures');
let renderedThumbnails = [];

const createThumbnail = (photo) => {
  const thumbnail = pictureTemplate.cloneNode(true);

  const img = thumbnail.querySelector('.picture__img');
  img.src = photo.url;
  img.alt = photo.description;

  thumbnail.querySelector('.picture__likes').textContent = photo.likes;
  thumbnail.querySelector('.picture__comments').textContent = photo.comments.length;

  thumbnail.addEventListener('click', (evt) => {
    evt.preventDefault();
    openBigPicture(photo);
  });

  return thumbnail;
};

const clearThumbnails = () => {
  renderedThumbnails.forEach((picture) => {
    picture.remove();
  });
  renderedThumbnails = [];
};

const renderThumbnails = (photos) => {
  clearThumbnails();

  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    const thumbnail = createThumbnail(photo);
    renderedThumbnails.push(thumbnail);
    fragment.append(thumbnail);
  });

  picturesContainer.append(fragment);
};

export { renderThumbnails };
