const response = await fetch("http://localhost:3000/item/top", {});

const data = await response;
console.log(data)

export {}