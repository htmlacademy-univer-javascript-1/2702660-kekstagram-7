const BASE_URL = 'https://32.javascript.htmlacademy.pro/kekstagram';

const Route = {
  GET_DATA: '/data',
  SEND_DATA: '/',
};

const Method = {
  GET: 'GET',
  POST: 'POST',
};

const getData = () => fetch(`${BASE_URL}${Route.GET_DATA}`)
  .then((response) => {
    if (!response.ok) {
      throw new Error();
    }
    return response.json();
  });

const sendData = (body) => fetch(`${BASE_URL}${Route.SEND_DATA}`, {
  method: Method.POST,
  body,
})
  .then((response) => {
    if (!response.ok) {
      throw new Error();
    }
  });

export { getData, sendData };
