# TeAviXo — edición gratuita

Agenda web para citas, viajes, reuniones, tareas y eventos personales. Utiliza Firebase Authentication y Cloud Firestore para cuentas y sincronización de eventos.

## Servicios y costos

Esta versión no añade servicios, funciones de servidor ni proveedores de pago. Usa el proyecto Firebase ya configurado en `config.js`. El uso de Firebase está sujeto a los límites y condiciones del plan gratuito de Google; no se puede garantizar que Google mantenga siempre las mismas cuotas o condiciones.

## Configuración de Firebase

1. En Firebase Console abre el proyecto `teavixo`.
2. En Authentication > Sign-in method, habilita Correo electrónico/contraseña.
3. Crea o habilita Cloud Firestore.
4. Publica las reglas del archivo `firestore.rules`.
5. Comprueba que la aplicación web configurada corresponda al proyecto incluido en `config.js`.

La configuración web de Firebase es pública por diseño. La protección de los datos depende de Authentication y de las reglas de Firestore. No publiques nunca claves privadas de cuentas de servicio.

## Funciones

- Registro e inicio de sesión por correo y contraseña.
- Eventos guardados por usuario en Firestore.
- Sincronización en tiempo real entre dispositivos mientras están conectados.
- Resumen, calendario, búsqueda y gestión de eventos.
- Instalación como PWA y caché básica de archivos.
- Notificaciones locales del navegador para los recordatorios configurados.

## Límite de las notificaciones gratuitas

Los recordatorios locales se programan en el dispositivo cuando la aplicación está abierta y el usuario ha concedido permiso de notificaciones. El navegador o el sistema operativo puede suspender la página y cancelar temporizadores; por eso **no se garantiza que una notificación llegue con la aplicación cerrada**. En esta edición no se usa Firebase Cloud Messaging ni se incluyen funciones programadas de servidor.

## Publicación

Puedes publicar los archivos en cualquier alojamiento HTTPS que ya tengas disponible. GitHub Pages puede servir los archivos estáticos de la web, pero no configura Firebase por sí solo. No se ha realizado ningún despliegue desde este paquete.


## Páginas separadas
- `index.html`: página principal informativa de TeAviXo, con explicación del servicio y botón «Obten TeAviXo» que lleva a `auth.html`.
- `auth.html`: registro e inicio de sesión con Firebase Authentication.
- `3746592873.html`: panel privado de recordatorios; requiere una sesión iniciada.

Publica todos los archivos en la raíz del mismo sitio. No cambies los nombres indicados.


## Separación de datos por cuenta

Cada cuenta autenticada tiene un espacio de datos independiente:
- Los eventos se guardan en `users/{uid}/events`, donde `{uid}` es el identificador único que Firebase Authentication asigna a esa cuenta.
- El panel obtiene el UID de la sesión autenticada y consulta únicamente esa subcolección.
- Las reglas de `firestore.rules` permiten leer y modificar documentos únicamente cuando `request.auth.uid` coincide con el UID de la ruta.
- Una cuenta no puede consultar, editar ni borrar los recordatorios de otra cuenta.

**Importante:** después de publicar el sitio, también debes publicar el contenido de `firestore.rules` en Firebase Console > Firestore Database > Rules. Si no publicas estas reglas, la separación no quedará protegida por Firebase aunque la interfaz muestre los datos separados.
