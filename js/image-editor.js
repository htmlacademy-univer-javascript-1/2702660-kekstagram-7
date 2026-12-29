const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;
const DEFAULT_SCALE = 100;

const EFFECTS = {
  none: {
    filter: '',
    min: 0,
    max: 100,
    step: 1,
    unit: '',
  },
  chrome: {
    filter: 'grayscale',
    min: 0,
    max: 1,
    step: 0.1,
    unit: '',
  },
  sepia: {
    filter: 'sepia',
    min: 0,
    max: 1,
    step: 0.1,
    unit: '',
  },
  marvin: {
    filter: 'invert',
    min: 0,
    max: 100,
    step: 1,
    unit: '%',
  },
  phobos: {
    filter: 'blur',
    min: 0,
    max: 3,
    step: 0.1,
    unit: 'px',
  },
  heat: {
    filter: 'brightness',
    min: 1,
    max: 3,
    step: 0.1,
    unit: '',
  },
};

const scaleSmallerButtonElement = document.querySelector('.scale__control--smaller');
const scaleBiggerButtonElement = document.querySelector('.scale__control--bigger');
const scaleValueElement = document.querySelector('.scale__control--value');
const previewImageElement = document.querySelector('.img-upload__preview img');
const effectLevelElement = document.querySelector('.effect-level__value');
const effectLevelSliderElement = document.querySelector('.effect-level__slider');
const effectLevelContainerElement = document.querySelector('.img-upload__effect-level');
const effectsListElement = document.querySelector('.effects__list');
const effectsPreviewsElements = document.querySelectorAll('.effects__preview');

let currentScale = DEFAULT_SCALE;
let currentEffect = 'none';

const updateScale = () => {
  scaleValueElement.value = `${currentScale}%`;
  previewImageElement.style.transform = `scale(${currentScale / 100})`;
};

const updateImagePreview = (imageUrl) => {
  previewImageElement.src = imageUrl;

  effectsPreviewsElements.forEach((preview) => {
    preview.style.backgroundImage = `url(${imageUrl})`;
  });
};

const onScaleSmallerClick = () => {
  if (currentScale > MIN_SCALE) {
    currentScale -= SCALE_STEP;
    updateScale();
  }
};

const onScaleBiggerClick = () => {
  if (currentScale < MAX_SCALE) {
    currentScale += SCALE_STEP;
    updateScale();
  }
};

const updateEffectLevel = (value) => {
  const effect = EFFECTS[currentEffect];
  effectLevelElement.value = parseFloat(value);

  if (currentEffect === 'none') {
    previewImageElement.style.filter = '';
    return;
  }

  previewImageElement.style.filter = `${effect.filter}(${value}${effect.unit})`;
};

const resetEffect = () => {
  currentEffect = 'none';
  effectLevelContainerElement.classList.add('hidden');
  updateEffectLevel(EFFECTS.none.max);
  if (effectLevelSliderElement.noUiSlider) {
    effectLevelSliderElement.noUiSlider.set(EFFECTS.none.max);
  }
};

const onEffectChange = (evt) => {
  if (evt.target.matches('.effects__radio')) {
    currentEffect = evt.target.value;
    const effect = EFFECTS[currentEffect];

    if (currentEffect === 'none') {
      effectLevelContainerElement.classList.add('hidden');
    } else {
      effectLevelContainerElement.classList.remove('hidden');
    }

    effectLevelSliderElement.noUiSlider.updateOptions({
      range: {
        min: effect.min,
        max: effect.max,
      },
      start: effect.max,
      step: effect.step,
    });

    updateEffectLevel(effect.max);
  }
};

const initSlider = () => {
  noUiSlider.create(effectLevelSliderElement, {
    range: {
      min: EFFECTS.none.min,
      max: EFFECTS.none.max,
    },
    start: EFFECTS.none.max,
    step: EFFECTS.none.step,
    connect: 'lower',
  });

  effectLevelSliderElement.noUiSlider.on('update', () => {
    const value = effectLevelSliderElement.noUiSlider.get();
    updateEffectLevel(value);
  });
};

const resetEditor = () => {
  currentScale = DEFAULT_SCALE;
  updateScale();
  resetEffect();
};

const initImageEditor = () => {
  updateScale();
  initSlider();
  resetEffect();

  scaleSmallerButtonElement.addEventListener('click', onScaleSmallerClick);
  scaleBiggerButtonElement.addEventListener('click', onScaleBiggerClick);
  effectsListElement.addEventListener('change', onEffectChange);
};

export { initImageEditor, resetEditor, updateImagePreview };
