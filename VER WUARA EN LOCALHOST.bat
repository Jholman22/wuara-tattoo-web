@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 goto use_python
where node >nul 2>nul
if not errorlevel 1 goto use_node
echo Necesitas Python 3 o Node.js para abrir la vista local.
echo Tambien puedes subir esta carpeta a un hosting estatico.
pause
exit /b 1

:use_python
echo Vista en este computador: http://127.0.0.1:8787
echo Para abrirla desde otro dispositivo conectado al mismo Wi-Fi, usa la direccion IPv4 de este computador:
ipconfig | findstr /i "IPv4"
echo En el iPhone abre Safari y escribe http://DIRECCION-IP:8787
echo Si Windows pregunta, permite el acceso en redes privadas.
echo Para detener el servidor, presiona Ctrl+C.
py -3 -m http.server 8787 --bind 0.0.0.0 --directory sitio
goto end

:use_node
echo Vista en este computador: http://127.0.0.1:8787
echo Para abrirla desde otro dispositivo conectado al mismo Wi-Fi, usa la direccion IPv4 de este computador:
ipconfig | findstr /i "IPv4"
echo En el iPhone abre Safari y escribe http://DIRECCION-IP:8787
echo Si Windows pregunta, permite el acceso en redes privadas.
echo Para detener el servidor, presiona Ctrl+C.
node "%~dp0server-lan.js"

:end
pause
