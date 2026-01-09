let ubicacionConfirmada = false;
let map;
let marker;

function obtenerUbicacion() {

    // Reinicia confirmación para cada intento
    ubicacionConfirmada = false;

    if (!navigator.geolocation) {
        alert("El GPS no está disponible en este dispositivo.");
        return;
    }

    // Mensaje para el usuario
    alert("Intentando obtener la ubicación GPS. Por favor, espere unos segundos.");

    navigator.geolocation.getCurrentPosition(
        function(pos) {

            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            document.getElementById("latitud").value = lat;
            document.getElementById("longitud").value = lon;

            mostrarMapa(lat, lon);

            // Confirmamos que esta ubicación sí es válida
            ubicacionConfirmada = true;
        },
        function(error) {
            alert("No se pudo obtener la ubicación. Intente nuevamente.");
        },
        {
            enableHighAccuracy: true,   // 🔑 más precisión
            timeout: 15000,
            maximumAge: 0              // 🔑 no usar ubicación vieja
        }
    );
}
function mostrarMapa(lat, lon) {

    if (!map) {

        map = L.map('map', {
            dragging: false,
            touchZoom: false,
            doubleClickZoom: false,
            scrollWheelZoom: false,
            boxZoom: false,
            keyboard: false
        }).setView([lat, lon], 17);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);

        marker = L.marker([lat, lon], {
            draggable: false
        }).addTo(map);

        setTimeout(() => {
            map.invalidateSize();
        }, 300);

    } else {

        marker.setLatLng([lat, lon]);
        map.setView([lat, lon], 17);

        setTimeout(() => {
            map.invalidateSize();
        }, 300);
    }
}
function enviarMarcacion() {

    if (!ubicacionConfirmada) {
        alert("Debe obtener la ubicación GPS antes de registrar.");
        return;
    }

    const url = "https://script.google.com/macros/s/AKfycbzpyZlG55xt2bVialmmQppm2-zqkkvXNW4wY-XdR-LHd2CP_CSO27q5z2nAxoSjlR87/exec";

    const datos = new URLSearchParams({
        responsable: document.getElementById("responsable").value,
        institucion: document.getElementById("institucion").value,
        tipo_marcacion: document.getElementById("tipo_marcacion").value,
        latitud: document.getElementById("latitud").value,
        longitud: document.getElementById("longitud").value,
        userAgent: navigator.userAgent
    });

    fetch(url, {
    method: "POST",
    body: datos,
    redirect: "follow"
})
.then(response => response.text())
.then(respuesta => {
    if (respuesta === "OK") {
        alert("Marcación registrada correctamente.");
    } else if (respuesta === "DUPLICADO") {
        alert("Esta marcación ya fue registrada hoy.");
    } else {
        alert("Respuesta del servidor: " + respuesta);
    }
})
.catch(error => {
    console.error(error);
    alert("Error al registrar la marcación.");
});
}