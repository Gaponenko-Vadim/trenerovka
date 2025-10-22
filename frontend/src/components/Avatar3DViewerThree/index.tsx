import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import styles from "./style.module.css";

interface Avatar3DViewerThreeProps {
  modelUrl: string;
  alt?: string;
}

const Avatar3DViewerThree: React.FC<Avatar3DViewerThreeProps> = ({
  modelUrl,
  alt = "3D Avatar",
}) => {
  console.log(
    "🎭 [Avatar3DViewerThree] Компонент рендерится, modelUrl:",
    modelUrl
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const skeletonRef = useRef<THREE.Skeleton | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);

  // Функция установки позы рук
  const setArmPose = (skeleton: THREE.Skeleton) => {
    skeleton.bones.forEach((bone) => {
      const boneName = bone.name.toLowerCase();

      if (boneName === "leftarm") {
        bone.rotation.x = (76 * Math.PI) / 180;
        bone.rotation.y = (-23 * Math.PI) / 180;
        bone.rotation.z = (-4 * Math.PI) / 180;
      }

      if (boneName === "rightarm") {
        bone.rotation.x = (76 * Math.PI) / 180;
        bone.rotation.y = (23 * Math.PI) / 180;
        bone.rotation.z = (4 * Math.PI) / 180;
      }

      if (boneName === "leftforearm") {
        bone.rotation.z = (5 * Math.PI) / 180;
      }

      if (boneName === "rightforearm") {
        bone.rotation.z = (-5 * Math.PI) / 180;
      }
    });

    skeleton.bones.forEach((bone) => {
      bone.updateMatrix();
    });
    skeleton.update();
  };

  useEffect(() => {
    console.log(
      "🔄 [Avatar3DViewerThree useEffect] Вызван useEffect, modelUrl:",
      modelUrl
    );

    // Сохраняем текущее значение containerRef для cleanup функции
    const container = containerRef.current;

    if (!container) {
      console.log(
        "⚠️ [Avatar3DViewerThree useEffect] containerRef.current отсутствует"
      );
      return;
    }

    console.log("🎬 [Avatar3DViewerThree] Инициализация Three.js сцены");

    // Создаем сцену с улучшенным фоном
    const scene = new THREE.Scene();
    // Более приятный градиентный фон (светло-голубой)
    scene.background = new THREE.Color(0xe8f4f8);
    // Добавляем легкий туман для глубины
    scene.fog = new THREE.Fog(0xe8f4f8, 10, 50);
    sceneRef.current = scene;

    // Создаем камеру
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.6, 2.5);
    cameraRef.current = camera;

    // Создаем рендерер с улучшенными настройками
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance" // Использовать дискретную видеокарту
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Ограничиваем для производительности

    // Улучшенная настройка теней
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Tone mapping для реалистичного освещения
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2; // Немного увеличиваем экспозицию

    // Правильная цветопередача (gamma коррекция)
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Добавляем контроллеры
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 1, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    controlsRef.current = controls;

    // Улучшенное освещение для реалистичности
    // Основное окружающее освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Главный направленный свет (ключевой свет) с улучшенными тенями
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;

    // Улучшенные настройки теней
    directionalLight.shadow.mapSize.width = 2048;  // Высокое разрешение теней
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -5;
    directionalLight.shadow.camera.right = 5;
    directionalLight.shadow.camera.top = 5;
    directionalLight.shadow.camera.bottom = -5;
    directionalLight.shadow.bias = -0.0001; // Убираем артефакты теней
    scene.add(directionalLight);

    // Заполняющий свет (fill light) - смягчает тени
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-5, 0, -5);
    scene.add(fillLight);

    // Контровой свет (rim light) - подсвечивает контур
    const rimLight = new THREE.DirectionalLight(0xaabbff, 0.5);
    rimLight.position.set(0, 5, -10);
    scene.add(rimLight);

    // Полусферное освещение для естественного градиента
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 0.6);
    scene.add(hemisphereLight);

    // Добавляем плоскость для теней (невидимая, только получает тени)
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.3 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2; // Поворачиваем горизонтально
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Загружаем модель
    console.log(
      "📥 [Avatar3DViewerThree] Начинаем загрузку 3D модели:",
      modelUrl
    );
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf: GLTF) => {
        console.log("✅ [Avatar3DViewerThree] 3D модель успешно загружена");
        const model = gltf.scene;

        // Удаляем старую модель если она есть
        if (modelRef.current) {
          console.log("🗑️ [Avatar3DViewerThree] Удаляем старую модель");
          scene.remove(modelRef.current);
          modelRef.current = null;
          skeletonRef.current = null;
        }

        // Центрируем модель
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.x = -center.x;
        model.position.y = -box.min.y;
        model.position.z = -center.z;

        // Обходим все объекты модели для улучшения качества
        model.traverse((child: THREE.Object3D) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;

            // Включаем отбрасывание и получение теней
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            // Улучшаем материалы для лучшего качества
            if (mesh.material) {
              const material = mesh.material as THREE.MeshStandardMaterial;

              // Если это MeshStandardMaterial, улучшаем его свойства
              if (material.isMeshStandardMaterial) {
                material.envMapIntensity = 1.0; // Усиливаем окружающее освещение
                material.needsUpdate = true;
              }
            }
          }

          // Находим скелет и сохраняем ссылку
          if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
            const skinnedMesh = child as THREE.SkinnedMesh;
            const skeleton = skinnedMesh.skeleton;

            if (skeleton) {
              skeletonRef.current = skeleton;
              // Применяем позу
              setArmPose(skeleton);
            }
          }
        });

        scene.add(model);
        modelRef.current = model;
        console.log("Model loaded and arms adjusted");
      },
      (progress: ProgressEvent) => {
        console.log(
          "Loading progress:",
          (progress.loaded / progress.total) * 100 + "%"
        );
      },
      (error: unknown) => {
        console.error("Error loading model:", error);
      }
    );

    // Анимационный цикл
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Обработка изменения размера окна
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    // Очистка
    return () => {
      console.log(
        "🧹 [Avatar3DViewerThree] Очистка компонента, размонтирование"
      );
      window.removeEventListener("resize", handleResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      if (modelRef.current && sceneRef.current) {
        sceneRef.current.remove(modelRef.current);
      }
      skeletonRef.current = null;
      modelRef.current = null;
      sceneRef.current = null;
      renderer.dispose();
      controls.dispose();
    };
  }, [modelUrl]);

  return <div ref={containerRef} className={styles.container} title={alt} />;
};

export default Avatar3DViewerThree;
