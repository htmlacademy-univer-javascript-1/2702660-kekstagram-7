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

function setActiveButton(button) {
  const activeButton = filterFormElement.querySelector('.img-filters__button--active');
  if (activeButton) {
    activeButton.classList.remove('img-filters__button--active');
  }
  button.classList.add('img-filters__button--active');
}

function renderFilteredPhotos(button) {
  let filteredPhotos = photos;

  if (button === randomButtonElement) {
    filteredPhotos = getRandomPhotos(photos);
  } else if (button === discussedButtonElement) {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  renderThumbnails(filteredPhotos);
}

const debouncedRender = debounce(renderFilteredPhotos, RERENDER_DELAY);

function onFilterClick(evt) {
  if (!evt.target.matches('.img-filters__button')) {
    return;
  }

  setActiveButton(evt.target);
  debouncedRender(evt.target);
}

function initFilters(loadedPhotos) {
  photos = loadedPhotos;
  filtersElement.classList.remove('img-filters--inactive');
  filterFormElement.addEventListener('click', onFilterClick);
}

export { initFilters };
