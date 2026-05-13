const API_URL = "http://3.92.209.212:8000";

async function register(event){
    event.preventDefault();

    const username = document.getElementById("register-username").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username,
            email,
            password
        })
    });

    const data = await response.json();

    console.log(data);

    if(data.id){
        localStorage.setItem("user", JSON.stringify(data));
        alert("Usuario registrado correctamente");
        window.location.href = "profile.html";
    }else{
        alert("Error al registrar usuario");
    }
}

async function login(event){
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const response = await fetch(
        `${API_URL}/users/login?email=${email}&password=${password}`,
        {
            method: "POST"
        }
    );

    const data = await response.json();

    console.log(data);

    if(data.user && data.user.id){
        localStorage.setItem("user", JSON.stringify(data.user));
        alert("Inicio de sesión correcto");
        window.location.href = "profile.html";
    }else{
        alert("Credenciales incorrectas");
    }
}

document.getElementById("register-form").addEventListener("submit", register);
document.getElementById("login-form").addEventListener("submit", login);