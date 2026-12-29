import { getData } from './api.js';
import { renderThumbnails } from './thumbnail.js';
import { initFilters } from './filters.js';
import './form.js';

const ERROR_MESSAGE = 'Не удалось загрузить данные с сервера. Попробуйте обновить страницу.';

const showLoadError = () => {
  const errorElement = document.createElement('div');
  errorElement.classList.add('data-error');
  errorElement.style.position = 'absolute';
  errorElement.style.left = '0';
  errorElement.style.top = '0';
  errorElement.style.right = '0';
  errorElement.style.padding = '10px';
  errorElement.style.backgroundColor = '#ff4e4e';
  errorElement.style.color = '#ffffff';
  errorElement.style.textAlign = 'center';
  errorElement.style.zIndex = '100';
  errorElement.textContent = ERROR_MESSAGE;

  document.body.append(errorElement);
};

getData()
  .then((photos) => {
    renderThumbnails(photos);
    initFilters(photos);
  })
  .catch(() => {
    showLoadError();
  });
