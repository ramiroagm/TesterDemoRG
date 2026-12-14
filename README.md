<p align="center">
  <img src="TesterBlazor/wwwroot/favicon.png" width="150" height="150">
</p>

# Memito Software: sitio y herramientas demo en .NET

Repositorio del sitio de [Memito Software](https://www.memitosoftware.com.uy), desarrollo de software a medida en Uruguay
con tecnologías Microsoft, y de una colección de herramientas .NET de demostración. 👋🏻

- **Portada**: [memitosoftware.com.uy](https://www.memitosoftware.com.uy), en `TesterBlazor/Components/Landing.razor`
  (servicios, cómo trabajamos, proyectos, experiencia y contacto).
- **Herramientas demo**: [memitosoftware.com.uy/home](https://www.memitosoftware.com.uy/home), con login de prueba (ver más abajo).

---

## Tabla de Contenidos

- [Memito Software: sitio y herramientas demo en .NET](#memito-software-sitio-y-herramientas-demo-en-net)
  - [Tabla de Contenidos](#tabla-de-contenidos)
    - [1 - Estado actual de la acción](#1---estado-actual-de-la-acción)
    - [2 - Introducción](#2---introducción)
    - [3 - Proyectos](#3---proyectos)
    - [4 - NuGets en uso](#4---nugets-en-uso)
    - [5 - Acciones](#5---acciones)
    - [6 - Licencia](#6---licencia)
  - [Agradecimientos](#agradecimientos)

---

### 1 - Estado actual de la acción

| Workflow         | Estado                                                                 |
|------------------|------------------------------------------------------------------------|
| .NET Core Desktop | [![.NET Core Desktop](https://github.com/ramiroagm/TesterDemoRG/actions/workflows/dotnet-desktop.yml/badge.svg?branch=master)](https://github.com/ramiroagm/TesterDemoRG/actions/workflows/dotnet-desktop.yml)

### 2 - Introducción

Además del sitio de la empresa, la solución reúne herramientas de prueba que muestran funcionalidades en funcionamiento: API, Blazor, Worker Service, WinForms, base de datos SQL, bot de Telegram e integración con Spotify. </br>
Las herramientas están publicadas en [memitosoftware.com.uy](https://www.memitosoftware.com.uy/home) (usuarios de prueba: `testeo` o `beta`, contraseña `1234`). </br>
Para más información: cada página cuenta con información al respecto de cada herramienta.

#### Configuración y modo demo

La aplicación ya no depende de Google Cloud Secret Manager. Todos los secretos se leen de la configuración de .NET
(`appsettings`, `dotnet user-secrets` o variables de entorno del servidor), **nunca del repositorio**:

| Clave | Variable de entorno | Para qué |
|-------|---------------------|----------|
| `ConnectionStrings:MemitoDB` | `ConnectionStrings__MemitoDB` | Base SQL Server. Si no está, el sitio funciona en **modo demo** con datos en memoria. |
| `Telegram:BotToken` | `Telegram__BotToken` | Token del bot (BotFather). Sin él, la página de Telegram avisa que no está configurado. |
| `Spotify:ClientId` / `Spotify:ClientSecret` | `Spotify__ClientId` / `Spotify__ClientSecret` | App de [Spotify for Developers](https://developer.spotify.com/dashboard) para la búsqueda. |

En **modo demo** el login (usuarios `admin`, `testeo`, `beta` con contraseña `1234`), Información de crédito, el reporte de bugs
y el historial de Telegram funcionan en memoria: los datos se comparten entre visitantes y se reinician con la aplicación.

En el servidor IIS conviene definir las variables a nivel del sitio, así no se pierden con cada despliegue (el despliegue reemplaza la carpeta entera):

```powershell
& "$env:windir\system32\inetsrv\appcmd.exe" set config "MemitoSoftware" -section:system.webServer/aspNetCore /+"environmentVariables.[name='Telegram__BotToken',value='<token>']" /commit:apphost
```

Para desarrollo local: `dotnet user-secrets set "Telegram:BotToken" "<token>" --project TesterBlazor`.

### 3 - Proyectos

A continuación veremos un listado de proyectos agregados a la solución e información básica de los mismos: </br>

- #### 3.1 - TestPro

  Proyecto de testeo unitario.

- #### 3.2 - TesterApi
  
  Proyecto API que genera un llamado a la librería general de esta solución para consultas genéricas parametrizadas.

- #### 3.3 - TesterBlazor

  Pantalla web en Blazor Server que conecta y testea varios de los servicios generados en la librería principal. <br />
  Contiene un menú básico para navegar entre las páginas relacionadas al proyecto, con algunos elementos de Bootstrap utilizados a modo de ejemplo (popovers, modales, etc...). <br />
  Por más información: en cada página se encontrarán ejemplos escritos, como instrucciones y otro tipo de información al respecto de cada herramienta.
  Se incluye una solución sobre ingreso e información de crédito, la cuál se desarrolla dentro del mismo proyecto para ser separada más adelante. <br />
  Contiene un amplio manejo de modales y componentes reutilizables y componentes de Bootstrap. 
  
- #### 3.4 - TesterDatabase

  Proyecto de SQL Server Database. </br>
  En este proyecto se podrá ver el tipo de estructura que se suele manejar (de forma simplificada) a la hora de generar scripts .sql. Para ejecutar local simplemente darle build al proyecto y luego publicar. Cabe destacar que se necesita SQL Server instalado. Recordar también que se generarán datos de prueba, y que no necesariamente la estructura de la base de datos estará 100% completa. </br>
  Para usar una base local, configurar `ConnectionStrings:MemitoDB` (ver "Configuración y modo demo").

- #### 3.5 - WinFormTester
  
  Formulario de Windows básico, funcionalmente completo que demostrará acciones básicas de las librerías de forma rápida y re-programable. La intención de esta aplicación no es más que a modo de prueba.

- #### 3.6 - TesterWorkerService
  
  Servicio de Windows de prueba que se encargará de ejecutar código automatizado y aplicar distintas formas de Log (texto, visor de eventos, consola, etc...). Principalmente, este servicio se utilizará para ejecuciones del bot de Telegram, aunque, no se descata que se utilice para otros tipos de servicios (más para actualizar a futuro).

- #### 3.7 - TesterProject
  
  Core y librería principal. Esta librería .NET es la que contiene todo el código principal para cada herramienta y proyecto que se utilizará en este repositorio a modo de prueba. Chequear la librería entera para ver ejemplos y código comentado.

  Código que actualmente se encuentra presente: </br>
  - Testeo de delegados
  - Testeo de inyección de dependencia
  - Conector de Instagram (con NuGet, solo en WinFormTester: la librería no oficial ya no funciona con Instagram y se quitó del sitio web)
  - Conector de Spotify (búsqueda de artistas, canciones y álbumes con Client Credentials)
  - Modo demo con datos en memoria (login, Información de crédito, bugs, historial de Telegram)
  - Manejo de contraseñas y keys
    - Configuración de .NET / variables de entorno (`SecretProvider`)
    - KeyVault de Azure
    - Cryptography (hash de contraseñas PBKDF2)
  - Conector de Telegram (BOT (Con NuGet))
    - Conexión con BOT (generado con BotFather)
    - Guardado de información en base de datos
    - Estructura para mensajes "Inline"
    - Recibir mensajes (texto, fotos)
    - Enviar mensajes
  - Acceso general a base de datos SQL Server
    - Ejecuciones de procedimientos almacenados
    - Insert de datos

### 4 - NuGets en uso

A continuación estaré explicando las librerías se utilizan en esta solución y el objetivo de las mismas: </br>

- Azure.Security.KeyVault.Secrets - Se obtiene información del KeyVault.
- SpotifyAPI.Web - Conexión con la API web de Spotify.
- [InstagramApiSharp](https://www.nuget.org/packages/InstagramApiSharp/1.8.0?_src=template) - Conexión con Instagram (Atención: utilizar esta API a su propio riesgo al igual que la herramienta dentro de esta aplicación)
- Serilog - Generación de Logs (todos los posibles)
- [Telegram.Bot](https://www.nuget.org/packages/Telegram.Bot/22.4.4?_src=template) - NuGet que facilita la conexión con los Bots de telegram. Ver la documentación pertinente. Utilizar el bot creado en esta aplicación a modo de prueba.

### 5 - Acciones

La acción en _master_ compila la solución, corre las pruebas y publica el sitio Blazor en el servidor Windows (IIS) por SSH con llave, en cada push a _master_. Ver `.github/workflows/dotnet-desktop.yml` para más información.

### 6 - Licencia

No hay una licencia pertinente actualmente, y se podrá utilizar el código y apropiarse del mismo.

## Agradecimientos

Gracias a estos usuarios por la ayuda con el desarrollo:
- [@eliana-viera](https://github.com/eliana-viera)
