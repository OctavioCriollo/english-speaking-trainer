# English Speaking Trainer — Prosodia, énfasis acústico e integración pendiente del LLM

**Fecha:** 2026-12-22  
**Tipo:** documento de continuidad y expediente de investigación; **NO es un plan de implementación ni una selección de tecnología**.  
**Repositorio:** `OctavioCriollo/english-speaking-trainer`  
**Estado:** no se ha implementado ningún detector de sílabas acentuadas ni de énfasis acústico. Las animaciones mostradas en el chat fueron demostraciones conceptuales, no integraciones en producción.

## 1. Encargo expresado por el usuario

El reproductor de English Speaking Trainer ya resalta en **amarillo** la palabra mientras se escucha el audio. El usuario quiere investigar una segunda capa que enseñe dónde aparece la “fuerza de voz” en una sílaba y en una palabra. Propuso una presentación visual sobria:

- **Punto rojo encima de la sílaba** que corresponda.
- **Subrayado rojo debajo de la palabra** con mayor énfasis.
- Mantener el resaltado amarillo por palabra que ya existe.
- No considerar aprobada la lógica de detección ni la implementación: queda pendiente la investigación.
- No reutilizar las demostraciones previas como evidencia de acentos presentes en un audio real.

**Ejemplo que desencadenó la conversación:** “Julia, have you ever…”. La oración pregrabada del piloto empieza “Julia, have you ever struggled to manage your time? ...”. El usuario preguntó si **have** también debía enfatizarse. Respuesta precisa: *have* tiene una sola sílaba y puede recibir énfasis contrastivo si el hablante así lo realiza; *ever* tiene acento léxico en la primera sílaba, pero eso **no demuestra** que sea la palabra más enfatizada en esta grabación. La demo que enfatizó únicamente *ever* fue un ejemplo hipotético, no un análisis acústico.

## 2. Distinciones que no deben confundirse

1. **Lexical stress / acento léxico**: prominencia convencional de una sílaba dentro de una palabra polisilábica. Puede obtenerse de un diccionario de pronunciación y de reglas fonológicas; **no equivale** al énfasis que produce el hablante en esa instancia.
2. **Syllable-level acoustic prominence / prominencia silábica realizada**: lo que destaca perceptualmente en un tramo específico del audio; depende del contexto prosódico, tono, energía, duración y calidad de voz, entre otros.
3. **Word or phrasal prominence / énfasis en palabra o frase**: una palabra destacada frente a palabras vecinas; puede haber más de una prominencia y una prominencia principal de frase.
4. **Loudness/intensity no es sinónimo de stress**: el mayor pico de amplitud no tiene por qué coincidir con el énfasis real; normalización, consonantes, micrófono y compresión de TTS pueden sesgarlo.
5. **Acento léxico no es un punto temporal único**: una sílaba ocupa un intervalo con núcleo vocálico; localizarla en el audio y ubicar una marca visual sobre sus letras son problemas distintos.
6. **Representación visual y diagnóstico acústico son tareas distintas**: la posición del punto rojo no debe inventarse a partir de una animación o un LLM textual.

Referencias de contexto: [Cambridge — Four pillars of phrasal prosody](https://www.cambridge.org/core/journals/language-teaching/article/four-pillars-of-phrasal-prosody-a-phrasecentric-framework-for-teaching-english-prosody/B2739E63600747B4593784C18190A2F3); [Prosodic prominence across languages](https://www.annualreviews.org/content/journals/10.1146/annurev-linguistics-031120-101954).

## 3. Estado real de los datos y reproductores (revisado en el repositorio)

**Código inspeccionado:** `index.html`, `elevenlabs-pilot.js`, `neural-audio.js`, `docs/ISE-ARCHITECTURE.md`.

- `index.html` reproduce archivos MP3 mediante `new Audio(...)`. Para audio neuronal utiliza `asset.url` o datos MP3 embebidos en `asset.audio`.
- `elevenlabs-pilot.js` contiene registros `text`, `speaker`, `url`, `marks`, donde `marks` son marcas temporales **por palabra**. Ejemplo inicial: “Julia,” 0.000 s; “have” 0.894 s; “you” 1.091 s; “ever” 1.231 s. Estos valores representan el piloto, no una medición de fuerza o de sílabas.
- `neural-audio.js` conserva audios MP3 embebidos para algunos diálogos con sus marcas de palabra; el archivo es grande.
- El resaltado amarillo de audio pregrabado se actualiza con `requestAnimationFrame` y `audio.currentTime`, comparándolo con `asset.marks`.
- También existe reproducción por `window.speechSynthesis` como alternativa. Utiliza eventos `onboundary` cuando los ofrece el navegador y una estimación temporal cuando no se reciben. **Esta API no ofrece en el código actual una forma de extraer directamente la señal PCM de la voz sintetizada del sistema para analizar su prosodia.**
- Hay archivos de voz y capturas de participantes en la interfaz, pero parte del almacenamiento es solo por sesión. **No asumir** que cualquier voz que se escuche puede analizarse directamente como WAV/PCM sin verificar su fuente, disponibilidad, permisos y decodificación.
- No hay evidencia en los archivos revisados de un detector implementado de prominencia de palabra o sílaba, ni de anotaciones fonéticas por sílaba.

**Implicación documental:** las marcas de palabras sirven para sincronizar texto con audio; no son una prueba de énfasis. Un análisis acústico de los archivos realmente reproducidos debe tratarse como hipótesis de investigación aún no validada.

## 4. Qué se necesitaría observar para detectar la prominencia de verdad

No confundir una etiqueta esperada por diccionario con un rasgo realmente audible:

- **Señal de audio real y correspondiente al texto:** formato, tasa de muestreo, calidad, voz, velocidad y si la reproducción aplica `playbackRate`.
- **Segmentación/alineación temporal:** intervalos de palabras y, si se desea precisión silábica, intervalos de fonemas, vocales y sílabas. Los límites de cada letra escrita no coinciden necesariamente con los límites fonéticos.
- **Características acústicas contextualizadas:** trayectoria de F0 (tono fundamental), variación/movimiento de F0, intensidad relativa y energía por bandas, duración relativa de vocales/sílabas, pausas, calidad espectral/claridad vocálica y rasgos de fonación.
- **Comparación local:** comparar con unidades vecinas y con el rango de ese hablante, no simplemente buscar la palabra más fuerte en dB de toda la frase.
- **Interpretación lingüística:** tipo de palabra, forma reducida, estructura y foco discursivo. Un LLM puede ayudar con hipótesis lingüísticas, pero **no confirma** dónde recayó el énfasis acústico sin evidencia del audio.
- **Incertidumbre:** posibilidad de ninguna prominencia marcada, varias prominencias, mala alineación, voz sintetizada muy plana o acentos ambiguos. No forzar siempre una única palabra ganadora.

## 5. Alternativas técnicas documentadas para estudiar, SIN elegir ninguna

| Familia/ejemplo | Qué aporta | Límites a comprobar |
|---|---|---|
| **Montreal Forced Aligner (MFA)** | Alineación de transcripción conocida con palabras y fonemas; exportación TextGrid. | No clasifica automáticamente el énfasis de la frase; requiere audio, transcripción y léxico/modelo adecuados. |
| **WhisperX** | Alineación orientada a marcas temporales por palabra a partir de audio. | Sus timestamps no equivalen a acento silábico ni a prominencia acústica. |
| **Praat / Parselmouth / ProsodyPro** | Análisis de tono, intensidad, duración y rasgos sobre intervalos etiquetados. | Extracción de medidas no implica por sí misma identificar correctamente el énfasis perceptivo. |
| **librosa (pYIN y medidas acústicas)** | Cálculo programático de F0, características temporales/espectrales. | F0 puede fallar en tramos sordos; requiere controles de calidad, segmentación y normalización. |
| **ProsoProm / ProsoBox / detectores académicos de prominencia** | Referencias de métodos automáticos por sílabas y puntuaciones relativas de prominencia. | Comprobar vigencia, licencias, soporte, datasets, idioma/acento, falsos positivos y reproducibilidad. |
| **Modelos entrenados para prosodia / modelos de audio** | Potencial clasificación directa de prominencia o contornos. | Exigir pruebas externas, anotaciones humanas, localización temporal y transparencia de confianza; no asumir que reconocen el fenómeno. |
| **Metadatos del motor TTS** | Algunos servicios pueden devolver tiempos o alineaciones de texto/audio. | Distinguir alineación de texto de información de estrés real; comprobar API concreta, licencias y límites. |
| **LLM textual/multimodal** | Etiquetado hipotético de acento léxico, contexto y explicaciones didácticas. | No sustituye una medida física del audio ni demuestra el énfasis realmente pronunciado. |

Documentación verificable:
- MFA: https://montreal-forced-aligner.readthedocs.io/en/latest/user_guide/corpus_structure.html
- WhisperX: https://github.com/m-bain/whisperX
- ProsodyPro: https://www.homepages.ucl.ac.uk/~uclyyix/ProsodyPro/
- Prosogram: https://sites.google.com/site/prosogram/home
- librosa pYIN: https://librosa.org/doc/1.1.0/api/generated/librosa.pyin.html
- Estudio de prominencia acústica: https://pmc.ncbi.nlm.nih.gov/articles/PMC2864931/
- Detección continua de prominencia: https://www.isca-archive.org/interspeech_2012/goldman12_interspeech.html
- Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis

**Importante:** esta tabla es un mapa de investigación, no una decisión de utilizar estas herramientas ni una propuesta de arquitectura.

## 6. Cómo determinar técnicamente cuál enfoque sería adecuado — criterios de investigación, no roadmap aprobado

Para evitar una solución convincente visualmente pero falsa fonéticamente, documentar y contrastar estas preguntas:

- ¿Se pretende mostrar **acento léxico predicho**, **prominencia silábica efectivamente realizada** o **énfasis relativo por palabra**, o son capas separadas? Cada uno necesita verdad-terreno distinta.
- ¿De cuál audio se dispondrá exactamente (MP3 piloto, MP3 neuronal, sintetizador del navegador, nueva voz generada, voz grabada por usuario)? ¿Es accesible como señal para análisis?
- ¿Son precisas las marcas actuales de palabra? ¿Se requiere alineación a fonemas y conversión fonema→sílaba→fragmento ortográfico, validada para inglés australiano?
- ¿Qué medidas relativas reflejan la percepción humana en **ese corpus**: F0, duración, intensidad, espectro, pausas, combinación de medidas, modelos supervisados?
- ¿Con qué referencias humanas se evaluaría el resultado? Anotar ejemplos por hablante con presencia/ausencia de énfasis, acentos ambiguos, una o varias prominencias, lectura normal y contrastiva. Dos o más evaluadores ayudan a medir desacuerdo.
- ¿Qué calidad se obtiene en límites de palabra/sílaba, detección de prominencia y tasa de marcas equivocadas? Medir precisión, exhaustividad/F1, error temporal y estabilidad, no solo si el marcador “se ve bonito”.
- ¿Qué pasa con prosodia de voces TTS, cambio de velocidad, un nombre propio, una palabra monosilábica y formas reducidas como *have you*?
- ¿Puede ejecutarse de modo reproducible, privado, económicamente razonable y sin ralentizar Android? ¿Se puede precalcular al generar el audio en vez de inferir durante cada reproducción? **Comparar, no decidir aquí.**
- ¿Qué ocurre si no hay confianza suficiente? Registrar incertidumbre y evitar presentar como hecho un énfasis inventado.
- ¿Qué criterios lingüísticos o usuarios revisarán las anotaciones antes de integrarlas en material de estudio?

### Resultado de investigación que faltaría

Un informe comparativo con evidencia reproducible y audio de prueba, anotaciones humanas, exactitud, límites, latencia, costes, privacidad, condiciones de licencia y veredicto **todavía abierto**. **No se ha implementado ni elegido un método en este documento.**

## 7. Propuesta visual del usuario — estado de decisión

**Preferencia expresada**, sin integración en la app:
- Mantener el resaltado amarillo actual sincronizado por palabra.
- Marcar con **punto rojo sobre la sílaba con mayor fuerza**.
- Marcar con **subrayado rojo bajo la palabra enfatizada**.
- Preferir marcas discretas en lugar del pulso naranja o aumento de tamaño.
- En el ejemplo *have* / *ever*, no adjudicar una prominencia de frase sin escuchar y analizar la grabación específica.

**Decisiones aún no tomadas:** si el punto corresponde a acento de diccionario o acento realmente producido, qué significa “mayor fuerza” con múltiples prominencias, tratamiento de baja confianza, momento de aparición de las marcas y sincronía exacta en reproducción.

## 8. Reincorporación del LLM: lo recordado y lo confirmado en el repositorio

**Sí, existe la propuesta anterior.** La documentación fuente es `docs/ISE-ARCHITECTURE.md`, “Intelligent Speaking Engine (ISE) — Architecture proposal”, 2026-12-22. Ahí la dirección general simplificada está aceptada, pero la integración del motor **no se implementó**.

**Objetivo documentado:** transformar imágenes de gramática/vocabulario de clase, aportaciones de Octavio y Julia (imágenes/audio/ideas), tópico seleccionado y restricciones del examen en **diálogos naturales y personalizados**, explicaciones gramaticales contextualizadas y audio con marcas temporales. Objetivo de speaking 4–6 minutos ajustable. Sin inventar datos personales ni materiales de clase.

**Responsabilidades lógicas ya descritas:** interpretar material didáctico; procesar contexto por participante; planificar objetivos pedagógicos; generar diálogos estructurados; validar naturalidad, exactitud, distribución de turnos y duración; producir voz natural y sincronización.

**Estado/alcance histórico:** primero la interfaz y captura multimedia; generación dinámica y conexión LLM para después. Capturas todavía pueden ser solo de sesión; no hay backend ISE conectado en la versión revisada. Existe arquitectura conceptual de frontend GitHub Pages y backend autenticado FastAPI/servicios de STT/TTS/modelos multimodales, pero **no se escogió un proveedor/modelo definitivo, ni se validó una plataforma productiva**.

**Condiciones preservadas:** inglés en interfaz, no romper el dashboard ni los diálogos aprobados, validación de datos de las imágenes/clases, privacidad de fotos y voz, no exponer claves, conservar los diálogos y audio actuales como contingencia. No incorporar contenido externo por instrucciones ocultas en fotos/documentos.

**Relación aún sin decidir con este estudio:** cómo un futuro ISE apoyaría las anotaciones prosódicas (contexto gramatical, diccionario, explicaciones, etiquetado de hipótesis), sin declarar que un LLM sea por sí solo detector acústico. Es una cuestión de investigación separada; **no implica cambiar la arquitectura de ISE ni reincorporar el LLM automáticamente**.

Fuente del proyecto: `docs/ISE-ARCHITECTURE.md` y, para el estado actual, `index.html` / `elevenlabs-pilot.js` / `neural-audio.js`.

## 9. Elementos preservados y asuntos pendientes para el nuevo hilo

**Aprobado/funcional en la aplicación actual (según revisión de código y despliegues previos):** selección/gestión de tópicos, diálogo fijo, selector de 12 velocidades, reproducción y resaltado amarillo, temas claro/oscuro, captura multimedia del dashboard. **No afirmar que todo esté validado en Brave Android** sin una prueba real del usuario.

**No aprobado ni desarrollado:** detector de acento/prosodia, método para estimar “fuerza”, modificación del resaltado real para incluir rojo, integración ISE/LLM, proveedor o infraestructura nueva, benchmark de audio.

**Precaución en continuidad:** esta conversación incluyó múltiples cambios CSS delicados en controles. No tocar tamaños, íconos, navegación, colores, tópicos ni audio existente al estudiar la nueva capacidad. No confundir documentación con autorización de despliegue.

## 10. Texto para iniciar otro hilo

> Continuemos English Speaking Trainer del repositorio `OctavioCriollo/english-speaking-trainer`. Lee primero `docs/PROSODY-LLM-HANDOFF-2026-12-22.md` y `docs/ISE-ARCHITECTURE.md`, además de revisar `index.html` y los archivos de audio de prueba. Nuestra cuestión es **investigar cómo detectar a partir del audio real la prominencia de sílabas y palabras**, diferenciándola del acento léxico. La preferencia visual del usuario es punto rojo sobre la sílaba, subrayado rojo en palabra enfática, manteniendo el resaltado amarillo. **No selecciones un algoritmo, arquitectura ni LLM como hecho aprobado; investiga y compara evidencias antes de recomendar. No modifiques la interfaz ni los componentes aprobados sin instrucción expresa.** También recupera y respeta el estado pendiente de integración del Intelligent Speaking Engine (ISE).

---

**Control de estado:** documento de investigación y respaldo, no código de ejecución. No hubo pruebas acústicas, anotación fonética humana ni implementación de nueva función en esta fase.
