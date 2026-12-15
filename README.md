# emailUPB

Implementación de panel de estudiante y administrador para la creación, recepción y aprobación de solicitudes

## Requisitos previos

- Nodejs
- Git
- MySQL workbench

## Instalación y arranque

1. Clonar el repositorio
2. cd /emailupb

## (Backend API)

3. ingresar al directorio /server:

   ```bash
   cd server
   ```

4. Definir las variables en el archivo .env
   dentro de MySQL Workbench, realizar las siguientes acciones:
   1.Crear una instancia
   2.Dentro de la instancia, crear un schema (el nombre del schema deberá ser puesto en la variable DB_NAME)
   3.utilizar el archivo sql correspondiente para crear las tablas dentro del schema (usar 'use <nombre_schema>' al inicio de la consulta)
   variable para el puerto de escucha del servidor:
   PORT=3000
   variables para la conexión con la base de datos:
   DB_HOST=
   DB_PORT=
   DB_USER=
   DB_PASSWORD=
   DB_NAME=

5. instalar paquetes de nodejs y correr el servidor:

````
```bash
npm install
npm start
````

- API: `http://localhost:3000`

## (Frontend)

7. Navegar al directorio /client en una nueva terminal:

   ```bash
     cd /client
   ```

8. instalar dependencias de nodejs e iniciar app:

   ```bash
     npm install
     npm run dev
   ```

   - URL: `http://localhost:5173`.

## Datos de prueba

Se tienen las siguientes credenciales dadas a continuación, las cuales pueden ser colocadas en la sección de código en la pantalla de inicio de sesión e ingresar sin contraseña.

- **estudiantes:** codigo `22222` / codigo `33333` /codigo `44444` /codigo `55555` /
- **administrador:** codigo `11111`
