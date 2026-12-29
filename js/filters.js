import { renderThumbnails } from './thumbnail.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;

const filtersElement = document.querySelector('.img-filters');
const filterFormElement = document.querySelector('.img-filters__form');
const randomButtonElement = document.querySelector('#filter-random');
const discussedButtonElement = document.querySelector('#filter-discussed');

let photos = [];
let activeButtonElement = filterFormElement.querySelector('.img-filters__button--active');

const getRandomPhotos = (photosArray) => {
  const shuffled = [...photosArray].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, RANDOM_PHOTOS_COUNT);
};

const getDiscussedPhotos = (photosArray) => [...photosArray].sort((photoA, photoB) => photoB.comments.length - photoA.comments.length);

const setActiveButton = (button) => {
  if (activeButtonElement) {
    activeButtonElement.classList.remove('img-filters__button--active');
  }
  button.classList.add('img-filters__button--active');
  activeButtonElement = button;
};

const renderFilteredPhotos = (button) => {
  let filteredPhotos = photos;

  if (button === randomButtonElement) {
    filteredPhotos = getRandomPhotos(photos);
  } else if (button === discussedButtonElement) {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  renderThumbnails(filteredPhotos);
};

const debouncedRender = debounce(renderFilteredPhotos, RERENDER_DELAY);

const onFilterClick = (evt) => {
  if (!evt.target.matches('.img-filters__button')) {
    return;
  }

  setActiveButton(evt.target);
  debouncedRender(evt.target);
};

const initFilters = (loadedPhotos) => {
  photos = loadedPhotos;
  filtersElement.classList.remove('img-filters--inactive');
  filterFormElement.addEventListener('click', onFilterClick);
};

export { initFilters };
