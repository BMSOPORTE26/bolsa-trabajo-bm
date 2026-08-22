/* =========================================================
   BM - BOLSA DE TRABAJO
   SCRIPT.JS
   GOOGLE APPS SCRIPT + DRIVE + SHEETS
========================================================= */


/* =========================================================
   CONFIGURACIÓN
========================================================= */

const URL_GOOGLE_APPS_SCRIPT =
    "https://script.google.com/macros/s/AKfycbzzkoWSIse8XN4C3hm8fHauUi6HBdsiDzizSkUdfTAPrbCR9h5QhimlVABWsA7UY38d/exec";


/* =========================================================
   ELEMENTOS
========================================================= */

const formulario =
    document.getElementById("formPostulacion");

const cvInput =
    document.getElementById("cv");

const nombreArchivo =
    document.getElementById("nombreArchivo");

const mensajeFormulario =
    document.getElementById("mensajeFormulario");

const loading =
    document.getElementById("loading");

const btnEnviar =
    document.getElementById("btnEnviar");

const campoNombre =
    document.getElementById("nombre");

const campoCorreo =
    document.getElementById("correo");

const campoTelefono =
    document.getElementById("telefono");

const campoCiudad =
    document.getElementById("ciudad");

const campoArea =
    document.getElementById("area");

const campoExperiencia =
    document.getElementById("experiencia");

const campoPrivacidad =
    document.getElementById("privacidad");


/* =========================================================
   MOSTRAR NOMBRE DEL ARCHIVO
========================================================= */

if (cvInput) {

    cvInput.addEventListener(
        "change",
        function() {


            if (
                !this.files ||
                !this.files.length
            ) {

                nombreArchivo.textContent =
                    "Ningún archivo seleccionado";

                return;

            }


            const archivo =
                this.files[0];


            nombreArchivo.textContent =
                archivo.name;


        }
    );

}


/* =========================================================
   VALIDAR ARCHIVO
========================================================= */

function validarArchivo(archivo) {


    if (!archivo) {

        return {

            valido: false,

            mensaje:
                "Selecciona tu CV."

        };

    }


    /* =============================================
       EXTENSIONES PERMITIDAS
    ============================================== */

    const extensionesPermitidas = [

        "pdf",
        "doc",
        "docx"

    ];


    const nombre =
        archivo.name.toLowerCase();


    const partes =
        nombre.split(".");


    const extension =
        partes.length > 1
            ? partes.pop()
            : "";


    if (
        !extensionesPermitidas.includes(
            extension
        )
    ) {

        return {

            valido: false,

            mensaje:
                "El CV debe estar en formato PDF, DOC o DOCX."

        };

    }


    /* =============================================
       TAMAÑO MÁXIMO
       10 MB
    ============================================== */

    const maximo =
        10 * 1024 * 1024;


    if (
        archivo.size > maximo
    ) {

        return {

            valido: false,

            mensaje:
                "El CV no puede superar los 10 MB."

        };

    }


    return {

        valido: true,

        mensaje: ""

    };

}


/* =========================================================
   ARCHIVO -> BASE64
========================================================= */

function archivoABase64(archivo) {


    return new Promise(
        function(resolve, reject) {


            const reader =
                new FileReader();


            reader.onload =
                function() {


                    try {


                        const resultado =
                            reader.result;


                        if (
                            !resultado ||
                            !resultado.includes(",")
                        ) {

                            reject(
                                new Error(
                                    "No fue posible leer el CV."
                                )
                            );

                            return;

                        }


                        const base64 =
                            resultado.split(",")[1];


                        resolve(base64);


                    } catch(error) {


                        reject(error);


                    }


                };


            reader.onerror =
                function(error) {


                    reject(error);


                };


            reader.readAsDataURL(
                archivo
            );


        }
    );

}


/* =========================================================
   LOADING
========================================================= */

function mostrarLoading() {


    if (loading) {

        loading.classList.add(
            "active"
        );

    }

}


function ocultarLoading() {


    if (loading) {

        loading.classList.remove(
            "active"
        );

    }

}


/* =========================================================
   MENSAJES
========================================================= */

function mostrarMensaje(
    texto,
    tipo
) {


    if (!mensajeFormulario) {

        return;

    }


    mensajeFormulario.textContent =
        texto;


    mensajeFormulario.className =
        "mensaje-formulario " +
        tipo;


}


function limpiarMensaje() {


    if (!mensajeFormulario) {

        return;

    }


    mensajeFormulario.textContent =
        "";


    mensajeFormulario.className =
        "mensaje-formulario";


}


/* =========================================================
   VALIDAR CAMPOS
========================================================= */

function validarFormulario() {


    /* =============================================
       NOMBRE
    ============================================== */

    if (!campoNombre.value.trim()) {

        mostrarMensaje(
            "Escribe tu nombre completo.",
            "error"
        );

        campoNombre.focus();

        return false;

    }


    /* =============================================
       CORREO
    ============================================== */

    if (!campoCorreo.value.trim()) {

        mostrarMensaje(
            "Escribe tu correo electrónico.",
            "error"
        );

        campoCorreo.focus();

        return false;

    }


    /* =============================================
       TELÉFONO
    ============================================== */

    if (!campoTelefono.value.trim()) {

        mostrarMensaje(
            "Escribe tu número de teléfono.",
            "error"
        );

        campoTelefono.focus();

        return false;

    }


    /* =============================================
       ÁREA
    ============================================== */

    if (!campoArea.value) {

        mostrarMensaje(
            "Selecciona el área en la que estás interesado.",
            "error"
        );

        campoArea.focus();

        return false;

    }


    /* =============================================
       PRIVACIDAD
    ============================================== */

    if (
        !campoPrivacidad.checked
    ) {

        mostrarMensaje(
            "Debes aceptar el uso de tus datos para continuar.",
            "error"
        );

        campoPrivacidad.focus();

        return false;

    }


    return true;

}


/* =========================================================
   ENVIAR POSTULACIÓN
========================================================= */

if (formulario) {


    formulario.addEventListener(
        "submit",
        async function(event) {


            event.preventDefault();


            limpiarMensaje();


            /* =============================================
               COMPROBAR URL
            ============================================== */

            if (
                !URL_GOOGLE_APPS_SCRIPT ||
                URL_GOOGLE_APPS_SCRIPT.includes(
                    "PEGAR_AQUI"
                )
            ) {

                mostrarMensaje(
                    "La conexión con Google Apps Script no está configurada.",
                    "error"
                );

                return;

            }


            /* =============================================
               VALIDAR FORMULARIO
            ============================================== */

            if (
                !validarFormulario()
            ) {

                return;

            }


            /* =============================================
               OBTENER DATOS
            ============================================== */

            const nombre =
                campoNombre.value.trim();


            const correo =
                campoCorreo.value.trim();


            const telefono =
                campoTelefono.value.trim();


            const ciudad =
                campoCiudad.value.trim();


            const area =
                campoArea.value;


            const experiencia =
                campoExperiencia.value.trim();


            /* =============================================
               OBTENER CV
            ============================================== */

            const archivo =
                cvInput &&
                cvInput.files &&
                cvInput.files.length
                    ? cvInput.files[0]
                    : null;


            /* =============================================
               VALIDAR CV
            ============================================== */

            const validacion =
                validarArchivo(
                    archivo
                );


            if (
                !validacion.valido
            ) {

                mostrarMensaje(
                    validacion.mensaje,
                    "error"
                );

                return;

            }


            /* =============================================
               MOSTRAR LOADING
            ============================================== */

            mostrarLoading();


            if (btnEnviar) {

                btnEnviar.disabled =
                    true;

            }


            try {


                /* =========================================
                   CONVERTIR CV A BASE64
                ========================================= */

                const base64 =
                    await archivoABase64(
                        archivo
                    );


                /* =========================================
                   CREAR OBJETO
                ========================================= */

                const datos = {


                    nombre:
                        nombre,


                    correo:
                        correo,


                    telefono:
                        telefono,


                    ciudad:
                        ciudad,


                    area:
                        area,


                    experiencia:
                        experiencia,


                    nombreArchivo:
                        archivo.name,


                    tipoArchivo:
                        archivo.type ||
                        "application/octet-stream",


                    archivoBase64:
                        base64


                };


                console.log(
                    "DATOS QUE SE ENVIARÁN:",
                    datos
                );


                /* =========================================
                   ENVIAR A GOOGLE APPS SCRIPT
                ========================================= */

                await fetch(
                    URL_GOOGLE_APPS_SCRIPT,
                    {

                        method: "POST",

                        mode: "no-cors",

                        headers: {

                            "Content-Type":
                                "text/plain;charset=utf-8"

                        },

                        body:
                            JSON.stringify(
                                datos
                            )

                    }
                );


                /* =========================================
                   MENSAJE DE ÉXITO
                ========================================= */

                mostrarMensaje(

                    "¡Tu postulación fue enviada correctamente! Gracias por tu interés en formar parte de BM.",

                    "exito"

                );


                /* =========================================
                   LIMPIAR FORMULARIO
                ========================================= */

                formulario.reset();


                if (nombreArchivo) {

                    nombreArchivo.textContent =
                        "Ningún archivo seleccionado";

                }


                /* =========================================
                   VOLVER AL INICIO DEL FORMULARIO
                ========================================= */

                formulario.scrollIntoView({

                    behavior: "smooth",

                    block: "center"

                });


            } catch(error) {


                console.error(
                    "ERROR AL ENVIAR:",
                    error
                );


                mostrarMensaje(

                    "Ocurrió un error al enviar la postulación. Intenta nuevamente.",

                    "error"

                );


            } finally {


                ocultarLoading();


                if (btnEnviar) {

                    btnEnviar.disabled =
                        false;

                }


            }


        }
    );

}


/* =========================================================
   ANIMACIÓN DEL FORMULARIO
========================================================= */

if (
    "IntersectionObserver" in window
) {


    const elementosAnimados =
        document.querySelectorAll(
            ".formulario-container, .nosotros-image, .nosotros-content, .contacto-item"
        );


    const observer =
        new IntersectionObserver(

            function(entries) {


                entries.forEach(
                    function(entry) {


                        if (
                            entry.isIntersecting
                        ) {


                            entry.target.classList.add(
                                "visible"
                            );


                            observer.unobserve(
                                entry.target
                            );


                        }


                    }
                );


            },
            {

                threshold: 0.1

            }

        );


    elementosAnimados.forEach(
        function(elemento) {

            observer.observe(
                elemento
            );

        }
    );

}


/* =========================================================
   INICIO
========================================================= */

console.log(
    "BM Bolsa de Trabajo cargada correctamente."
);