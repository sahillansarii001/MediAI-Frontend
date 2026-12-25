let faceApiModule;
let modelsLoaded = false;

export const loadFaceApiModels = async () => {
  if (typeof window === "undefined" || modelsLoaded) return;

  try {
    // Dynamic import avoids SSR TextEncoder errors from face-api in Next.js.
    faceApiModule = await import("@vladmandic/face-api");
    await faceApiModule.tf.setBackend("webgl");
    await faceApiModule.tf.ready();

    const modelBaseUrl = "/models";
    await Promise.all([
      faceApiModule.nets.ssdMobilenetv1.loadFromUri(modelBaseUrl),
      faceApiModule.nets.faceLandmark68Net.loadFromUri(modelBaseUrl),
      faceApiModule.nets.faceRecognitionNet.loadFromUri(modelBaseUrl),
    ]);
    modelsLoaded = true;
  } catch (error) {
    console.error("Failed to load face detection models:", error);
  }
};

export const getFaceEmbeddingLocal = async (imageElement) => {
  if (typeof window === "undefined") return null;
  await loadFaceApiModels();
  if (!faceApiModule) return null;

  try {
    const maxWidth = 400;
    const scale = imageElement.width > maxWidth ? maxWidth / imageElement.width : 1;

    const canvas = document.createElement("canvas");
    canvas.width = imageElement.width * scale;
    canvas.height = imageElement.height * scale;
    canvas.getContext("2d").drawImage(imageElement, 0, 0, canvas.width, canvas.height);

    const detection = await faceApiModule
      .detectSingleFace(
        canvas,
        new faceApiModule.SsdMobilenetv1Options({ minConfidence: 0.1 }),
      )
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) return null;
    return Array.from(detection.descriptor);
  } catch (error) {
    console.error("Failed to extract face embedding:", error);
    return null;
  }
};
