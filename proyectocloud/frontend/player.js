const API_URL = "http://3.92.209.212:8000";

const params = new URLSearchParams(window.location.search);
const videoId = params.get("id");

let currentVideo = null;

async function loadVideo() {
    const response = await fetch(`${API_URL}/videos/${videoId}`);
    const video = await response.json();

    currentVideo = video;

    const player = document.getElementById("video-player");
    player.src = video.video_url;

    document.getElementById("video-title").textContent = video.title;
    document.getElementById("video-description").textContent = video.description;

    loadRecommendations(video.category_id);
}

async function loadComments() {
    const response = await fetch(`${API_URL}/videos/${videoId}/comments`);
    const comments = await response.json();

    const container = document.getElementById("comments-container");
    container.textContent = "";

    comments.forEach(comment => {
        const div = document.createElement("div");
        div.className = "comment-card";

        const text = document.createElement("p");
        text.textContent = comment.content;

        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.style.marginTop = "10px";
        editButton.style.marginRight = "10px";

        editButton.addEventListener("click", async () => {
            const newContent = prompt("Editar comentario:", comment.content);

            if (!newContent || newContent.trim() === "") {
                return;
            }

            await fetch(`${API_URL}/comments/${comment.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    content: newContent
                })
            });

            loadComments();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Eliminar";
        deleteButton.style.marginTop = "10px";
        deleteButton.style.background = "#444";

        deleteButton.addEventListener("click", async () => {
            const confirmDelete = confirm("¿Eliminar este comentario?");

            if (!confirmDelete) {
                return;
            }

            await fetch(`${API_URL}/comments/${comment.id}`, {
                method: "DELETE"
            });

            loadComments();
        });

        div.appendChild(text);
        div.appendChild(editButton);
        div.appendChild(deleteButton);

        container.appendChild(div);
    });
}

async function createComment(event) {
    event.preventDefault();

    const input = document.getElementById("comment-input");
    const content = input.value.trim();

    if (content === "") {
        return;
    }

    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
        alert("Debes iniciar sesión para comentar");
        window.location.href = "auth.html";
        return;
    }

    const user = JSON.parse(savedUser);

    await fetch(`${API_URL}/comments`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            content: content,
            user_id: user.id,
            video_id: Number(videoId)
        })
    });

    input.value = "";
    loadComments();
}

async function loadRecommendations(categoryId) {
    const response = await fetch(`${API_URL}/videos/random/${categoryId}`);
    const videos = await response.json();

    const container = document.getElementById("recommendations-container");
    container.textContent = "";

    videos.forEach(video => {
        if (video.id === Number(videoId)) {
            return;
        }

        const card = document.createElement("article");
        card.className = "recommendation-card";

        const img = document.createElement("img");
        img.src = video.thumbnail_url;
        img.alt = video.title;

        const title = document.createElement("h3");
        title.textContent = video.title;

        const button = document.createElement("button");
        button.textContent = "Ver";

        button.addEventListener("click", () => {
            window.location.href = `player.html?id=${video.id}`;
        });

        card.appendChild(img);
        card.appendChild(title);
        card.appendChild(button);

        container.appendChild(card);
    });
}

document.getElementById("comment-form").addEventListener("submit", createComment);

loadVideo();
loadComments();