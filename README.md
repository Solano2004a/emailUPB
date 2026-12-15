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
   Luego de haber instalado MySQL workbench, haber creado una instancia, haber creado un schema y haber creado las tablas correspondientes, ingresa los datos de la instancia en las variables que inicien con 'DB' para poder conectarse desde el servidor a la instancia creada.

   PORT=3000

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

Se tienen las siguientes credenciales dadas a continuación, las cuales aún no manejan sistema de login para las sesiones.

- **estudiantes:** codigo `22222` / codigo `33333` /codigo `44444` /codigo `55555` /
- **administrador:** codigo `11111`

## variables del enorno:
