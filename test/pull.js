const response = await fetch("http://localhost:3000/item/top", {});

const data = await response;
const json = await data.json();
console.log(json);

export {}