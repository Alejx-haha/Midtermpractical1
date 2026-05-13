const API_URL = "http://3.92.209.212:8000";

const savedUser = localStorage.getItem("user");

if (!savedUser) {
    window.location.href = "auth.html";
}

const user = JSON.parse(savedUser);

if (!user || !user.id) {
    localStorage.clear();
    window.location.href = "auth.html";
}

async function loadProfile() {
    const response = await fetch(`${API_URL}/users/${user.id}`);
    const profile = await response.json();

    const container = document.getElementById("profile-container");
    container.textContent = "";

    const username = document.createElement("h3");
    username.textContent = `Usuario: ${profile.username}`;

    const email = document.createElement("p");
    email.textContent = `Correo: ${profile.email}`;

    const id = document.createElement("p");
    id.textContent = `ID: ${profile.id}`;

    container.appendChild(username);
    container.appendChild(email);
    container.appendChild(id);
}

async function getOrCreateCategory(categoryName){

    const response = await fetch(`${API_URL}/categories`);
    const categories = await response.json();

    const existingCategory = categories.find(category =>
        category.name.toLowerCase() === categoryName.toLowerCase()
    );

    if(existingCategory){
        return existingCategory.id;
    }

    const createResponse = await fetch(`${API_URL}/categories`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: categoryName
        })
    });

    const newCategory = await createResponse.json();

    return newCategory.id;
}

async function uploadFile(endpoint, file){

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        body: formData
    });

    return await response.json();
}

async function createVideo(event){

    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const categoryName = document.getElementById("upload-category").value.trim();

    const videoFile = document.getElementById("video-file").files[0];
    const thumbnailFile = document.getElementById("thumbnail-file").files[0];

    if(categoryName === ""){
        alert("Escribe una categoría");
        return;
    }

    const categoryId = await getOrCreateCategory(categoryName);

    const videoData = await uploadFile("/upload/video", videoFile);
    const thumbnailData = await uploadFile("/upload/thumbnail", thumbnailFile);

    await fetch(`${API_URL}/videos`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: title,
            description: description,
            video_url: videoData.video_url,
            thumbnail_url: thumbnailData.thumbnail_url,
            user_id: user.id,
            category_id: Number(categoryId)
        })
    });

    document.getElementById("upload-form").reset();

    loadUserVideos();
}

async function loadUserVideos() {
    const response = await fetch(`${API_URL}/users/${user.id}/videos`);
    const videos = await response.json();

    const container = document.getElementById("user-videos-container");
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

        const title = document.createElement("h3");
        title.textContent = video.title;

        const watchButton = document.createElement("button");
        watchButton.textContent = "Ver video";

        watchButton.addEventListener("click", () => {
            window.location.href = `player.html?id=${video.id}`;
        });

        const updateThumbnailButton = document.createElement("button");
        updateThumbnailButton.textContent = "Actualizar miniatura";
        updateThumbnailButton.style.background = "#555";

        updateThumbnailButton.addEventListener("click", async () => {
            const newThumbnail = prompt("Pega la nueva URL de la miniatura:");

            if (!newThumbnail || newThumbnail.trim() === "") {
                return;
            }

            await fetch(
                `${API_URL}/videos/${video.id}/thumbnail?thumbnail_url=${encodeURIComponent(newThumbnail)}`,
                {
                    method: "PUT"
                }
            );

            loadUserVideos();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Eliminar video";
        deleteButton.style.background = "#444";

        deleteButton.addEventListener("click", async () => {
            const confirmDelete = confirm("¿Seguro que deseas eliminar este video?");

            if (!confirmDelete) {
                return;
            }

            await fetch(`${API_URL}/videos/${video.id}`, {
                method: "DELETE"
            });

            loadUserVideos();
        });

        info.appendChild(title);
        info.appendChild(watchButton);
        info.appendChild(updateThumbnailButton);
        info.appendChild(deleteButton);

        card.appendChild(image);
        card.appendChild(info);

        container.appendChild(card);
    });
}

document.getElementById("logout-button").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "auth.html";
});

document.getElementById("upload-form").addEventListener("submit", createVideo);

loadProfile();
loadUserVideos();