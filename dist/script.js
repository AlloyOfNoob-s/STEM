"use strict";
const home_btn = document.getElementById("home-btn");
const event_btn = document.getElementById("event-btn");
const item_btn = document.getElementById("item-btn");
let current_page = "home";
function change_page(start_page, end_page) {
    document.getElementById(start_page + "-btn")?.classList.remove("pressed");
    document.getElementById(end_page + "-btn")?.classList.add("pressed");
    document
        .getElementById(end_page)
        ?.scrollIntoView({ behavior: "smooth", inline: "start" });
    console.log(start_page + "-btn");
    current_page = end_page;
}
home_btn.onmousedown = () => change_page(current_page, "home");
event_btn.onmousedown = () => change_page(current_page, "event");
item_btn.onmousedown = () => change_page(current_page, "item");
