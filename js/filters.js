import { renderThumbnails } from './thumbnail.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;

const filtersElement = document.querySelector('.img-filters');
const filterFormElement = document.querySelector('.img-filters__form');
const randomButtonElement = document.querySelector('#filter-random');
const discussedButtonElement = document.querySelector('#filter-discussed');

let photos = [];

function getRandomPhotos(photosArray) {
  const shuffled = [...photosArray].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, RANDOM_PHOTOS_COUNT);
}

function getDiscussedPhotos(photosArray) {
  return [...photosArray].sort((photoA, photoB) => photoB.comments.length - photoA.comments.length);
}

function onFilterClick(evt) {
  if (!evt.target.matches('.img-filters__button')) {
    return;
  }

  const activeButton = filterFormElement.querySelector('.img-filters__button--active');
  if (activeButton) {
    activeButton.classList.remove('img-filters__button--active');
  }
  evt.target.classList.add('img-filters__button--active');

  let filteredPhotos = photos;

  if (evt.target === randomButtonElement) {
    filteredPhotos = getRandomPhotos(photos);
  } else if (evt.target === discussedButtonElement) {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  renderThumbnails(filteredPhotos);
}

const debouncedOnFilterClick = debounce(onFilterClick, RERENDER_DELAY);

function initFilters(loadedPhotos) {
  photos = loadedPhotos;
  filtersElement.classList.remove('img-filters--inactive');
  filterFormElement.addEventListener('click', debouncedOnFilterClick);
}

export { initFilters };
