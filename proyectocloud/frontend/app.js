const API_URL = "http://3.92.209.212:8000";

async function loadVideos(){

    const response = await fetch(`${API_URL}/videos`);
    const videos = await response.json();

    renderVideos(videos);
}

function renderVideos(videos){

    const container = document.getElementById("videos-container");
    container.textContent = "";

    videos.forEach(video => {

        const card = document.createElement("article");
        card.className = "video-card";

        const image = document.createElement("img");
        image.src = video.thumbnail_url;
        image.className = "thumbnail";
        image.alt = video.title;

        const info = document.createElement("div");
        info.className = "video-info";

        const title = document.createElement("h2");
        title.className = "video-title";
        title.textContent = video.title;

        const watchButton = document.createElement("button");
        watchButton.textContent = "Ver video";

        watchButton.addEventListener("click", () => {
            window.location.href = `player.html?id=${video.id}`;
        });

        info.appendChild(title);
        info.appendChild(watchButton);

        card.appendChild(image);
        card.appendChild(info);

        container.appendChild(card);
    });
}

async function loadCategories(){

    const response = await fetch(`${API_URL}/categories`);
    const categories = await response.json();

    const filterSelect = document.getElementById("category-filter");
    filterSelect.textContent = "";

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "Todas las categorías";

    filterSelect.appendChild(allOption);

    categories.forEach(category => {

        const optionFilter = document.createElement("option");
        optionFilter.value = category.id;
        optionFilter.textContent = category.name;

        filterSelect.appendChild(optionFilter);
    });
}

async function searchVideos(event){

    event.preventDefault();

    const title = document.getElementById("search-input").value.trim();

    if(title === ""){
        loadVideos();
        return;
    }

    const response = await fetch(
        `${API_URL}/videos/search/${encodeURIComponent(title)}`
    );

    const videos = await response.json();

    renderVideos(videos);
}

async function filterByCategory(event){

    const categoryId = event.target.value;

    if(categoryId === ""){
        loadVideos();
        return;
    }

    const response = await fetch(
        `${API_URL}/categories/${categoryId}/videos`
    );

    const videos = await response.json();

    renderVideos(videos);
}

document.getElementById("search-form").addEventListener("submit", searchVideos);
document.getElementById("category-filter").addEventListener("change", filterByCategory);

loadCategories();
loadVideos();