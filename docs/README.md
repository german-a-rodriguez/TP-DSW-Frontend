# Documentación técnica – Frontend Nexus Gym

Esta carpeta contiene documentación técnica del Frontend de Nexus Gym, proyecto de Desarrollo de Software UTN FRRo.

## Documentos

- [Arquitectura](./arquitectura.md): estructura de la aplicación React, vistas, paneles, servicios, sesión y comunicación API.
- [Testing](./testing.md): Vitest, Playwright, comandos y alcance de pruebas.
- [Guía de instalación y ejecución](../README.md): instalación y uso local.
- [Repositorio Backend en GitHub](https://github.com/SantiagoPacenza/TP-DSW-Backend): el Backend tiene su propia documentación en la carpeta `docs/` de ese repositorio.

## Resumen

El Frontend es una SPA (Single Page Application) realizada con React, TypeScript y Vite. Presenta vistas públicas y paneles según el rol del usuario. Los servicios encapsulan las peticiones HTTP a la API del Backend. El Frontend no se conecta directamente a MySQL.
