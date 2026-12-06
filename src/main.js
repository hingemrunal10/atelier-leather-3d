import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ======================================
// 1. SCENE SETUP
// ======================================

const container = document.getElementById("scene-container");

if (!container) {
    throw new Error("Scene container not found.");
}

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 0.55, 8);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

// ======================================
// 2. CAMERA CONTROLS
// ======================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 10;
controls.target.set(0, 0.3, 0);

// ======================================
// 3. PREMIUM LIGHTING
// ======================================

scene.add(new THREE.AmbientLight(0xffffff, 1.35));

const keyLight = new THREE.DirectionalLight(0xffe0bd, 3);
keyLight.position.set(4, 6, 6);
keyLight.castShadow = true;
scene.add(keyLight);

const fillLight = new THREE.PointLight(0xc58b65, 25, 15);
fillLight.position.set(-4, 1, 4);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xffffff, 20, 15);
rimLight.position.set(2, 3, -4);
scene.add(rimLight);

// ======================================
// 4. FLOOR AND SHADOW
// ======================================

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({
        color: 0x21160f,
        roughness: 0.9
    })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.23;
floor.receiveShadow = true;
scene.add(floor);

const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 48),
    new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.3
    })
);

shadow.rotation.x = -Math.PI / 2;
shadow.position.set(0, -1.215, 0);
shadow.scale.set(1.2, 0.45, 1);
scene.add(shadow);

// ======================================
// 5. HANDBAG GROUP
// ======================================

const handbag = new THREE.Group();
scene.add(handbag);

const parts = [];

// ======================================
// 6. PROCEDURAL LEATHER TEXTURE
// ======================================

function createLeatherTexture() {
    const size = 512;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#9b7055";
    ctx.fillRect(0, 0, size, size);

    const imageData = ctx.getImageData(0, 0, size, size);
    const pixels = imageData.data;

    for (let i = 0; i < pixels.length; i += 4) {
        const noise = (Math.random() - 0.5) * 25;

        pixels[i] += noise;
        pixels[i + 1] += noise;
        pixels[i + 2] += noise;
    }

    ctx.putImageData(imageData, 0, 0);


// Fine natural leather grain and pores

 // Visible premium leather grain
for (let i = 0; i < 6500; i++) {

    const x = Math.random() * size;
    const y = Math.random() * size;

    ctx.beginPath();

    ctx.ellipse(
        x,
        y,
        1.2 + Math.random() * 2.2,
        0.9 + Math.random() * 1.7,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = Math.random() > 0.5
        ? "rgba(35, 15, 8, 0.32)"
        : "rgba(255, 220, 185, 0.25)";

    ctx.fill();
}

// Subtle natural leather grain lines
for (let i = 0; i < 700; i++) {

    const x = Math.random() * size;
    const y = Math.random() * size;

    ctx.beginPath();
    ctx.moveTo(x, y);

    ctx.lineTo(
        x + Math.random() * 5,
        y + Math.random() * 3
    );

    ctx.strokeStyle = Math.random() > 0.5
        ? "rgba(40, 20, 12, 0.12)"
        : "rgba(255, 225, 195, 0.10)";

    ctx.lineWidth = 0.7;
    ctx.stroke();
}


    const texture = new THREE.CanvasTexture(canvas);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(
        4,
        renderer.capabilities.getMaxAnisotropy()
    );

    return texture;
}

const leatherTexture = createLeatherTexture();

const bumpTexture = leatherTexture.clone();
bumpTexture.colorSpace = THREE.NoColorSpace;
bumpTexture.needsUpdate = true;

 // ======================================
// 7. MATERIALS
// ======================================

const leatherMaterial = new THREE.MeshStandardMaterial({
    color: 0xB8794A, // Warm Cognac Brown
    map: leatherTexture,
    bumpMap: bumpTexture,
    bumpScale: 0.085,
    roughness: 0.52,
    metalness: 0.015,
    envMapIntensity: 1.0
});

const darkLeatherMaterial = new THREE.MeshStandardMaterial({
    color: 0x68432D, // Rich Dark Brown
    map: leatherTexture,
    bumpMap: bumpTexture,
    bumpScale: 0.065,
    roughness: 0.58,
    metalness: 0.01,
    envMapIntensity: 0.9
});

// Premium dark-brown leather edge paint
const edgePaintMaterial = new THREE.MeshStandardMaterial({
    color: 0x321b13,
    roughness: 0.42,
    metalness: 0.01
});


const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2cf83,
    metalness: 0.98,
    roughness: 0.12,
    envMapIntensity: 2.0
});

const goldDarkMaterial = new THREE.MeshStandardMaterial({
    color: 0x94652d,
    metalness: 0.95,
    roughness: 0.19,
    envMapIntensity: 1.6
});


const stitchMaterial = new THREE.MeshStandardMaterial({
    color: 0xc49a62,
    roughness: 0.78,
    metalness: 0.0
});

// ======================================
// 8. PART CREATION HELPER
// ======================================

function addPart(geometry, material, position, name) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    mesh.userData.name = name;
    mesh.userData.originalPosition = mesh.position.clone();

    handbag.add(mesh);
    parts.push(mesh);

    return mesh;
}

// ======================================
// 9. CUSTOM LEATHER PANEL
// ======================================

function createPanelGeometry(shape, depth, bevel = 0.025) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: bevel,
        bevelThickness: bevel
    });

    geometry.translate(0, 0, -depth / 2);

    return geometry;
}


 // ======================================
 // 10. HOLLOW STRUCTURED BAG BODY
 // ======================================

const bodyShape = new THREE.Shape();

bodyShape.moveTo(-1.55, -0.94);
bodyShape.bezierCurveTo(-1.72, -0.94, -1.82, -0.78, -1.82, -0.58);
bodyShape.lineTo(-1.78, 0.43);
bodyShape.bezierCurveTo(-1.78, 0.72, -1.62, 0.82, -1.4, 0.82);
bodyShape.lineTo(1.4, 0.82);
bodyShape.bezierCurveTo(1.62, 0.82, 1.78, 0.72, 1.78, 0.43);
bodyShape.lineTo(1.82, -0.58);
bodyShape.bezierCurveTo(1.82, -0.78, 1.72, -0.94, 1.55, -0.94);
bodyShape.closePath();

// Front leather wall
addPart(
    createPanelGeometry(bodyShape, 0.08, 0.025),
    leatherMaterial,
    [0, -0.15, 0.43],
    "Main Front Leather Body Wall"
);

// Rear leather wall
addPart(
    createPanelGeometry(bodyShape, 0.08, 0.025),
    leatherMaterial,
    [0, -0.15, -0.43],
    "Main Rear Leather Body Wall"
);

// Left interior structural wall
addPart(
    new RoundedBoxGeometry(0.12, 1.75, 0.86, 6, 0.035),
    darkLeatherMaterial,
    [-1.76, -0.20, 0],
    "Left Structural Body Wall"
);

// Right interior structural wall
addPart(
    new RoundedBoxGeometry(0.12, 1.75, 0.86, 6, 0.035),
    darkLeatherMaterial,
    [1.76, -0.20, 0],
    "Right Structural Body Wall"
);

// Bottom structural leather panel
addPart(
    new RoundedBoxGeometry(3.45, 0.08, 0.82, 6, 0.025),
    darkLeatherMaterial,
    [0, -1.02, 0],
    "Hollow Body Bottom Panel"
);


// ======================================
// 11. FRONT LOWER LEATHER PANEL
// ======================================

const lowerPanelShape = new THREE.Shape();

lowerPanelShape.moveTo(-1.48, -0.65);
lowerPanelShape.lineTo(1.48, -0.65);
lowerPanelShape.lineTo(1.48, 0.38);
lowerPanelShape.lineTo(-1.48, 0.38);
lowerPanelShape.closePath();

addPart(
    createPanelGeometry(lowerPanelShape, 0.055, 0.018),
    leatherMaterial,
    [0, -0.18, 0.535],
    "Front Leather Surface"
);

// ======================================
// 12. HINGED FRONT LEATHER FLAP
// ======================================

const flapShape = new THREE.Shape();

flapShape.moveTo(-1.62, 0.32);
flapShape.lineTo(1.62, 0.32);
flapShape.lineTo(1.59, -0.05);

flapShape.bezierCurveTo(
    1.57, -0.24,
    1.42, -0.32,
    1.25, -0.32
);

flapShape.lineTo(-1.25, -0.32);

flapShape.bezierCurveTo(
    -1.42, -0.32,
    -1.57, -0.24,
    -1.59, -0.05
);

flapShape.closePath();

// Hinge pivot positioned at the top edge
const flapPivot = new THREE.Group();

flapPivot.position.set(0, 0.80, 0.61);

handbag.add(flapPivot);

// Front flap leather mesh
const flapMesh = new THREE.Mesh(
    createPanelGeometry(flapShape, 0.09, 0.035),
    leatherMaterial
);

flapMesh.position.set(0, -0.32, 0);

flapMesh.castShadow = true;
flapMesh.receiveShadow = true;

flapMesh.userData.name = "Curved Front Leather Flap";

flapMesh.userData.originalPosition =
    flapMesh.position.clone();

flapPivot.add(flapMesh);

parts.push(flapMesh);

// Store the hinge for the opening animation
flapPivot.userData.name = "Front Flap Hinge";
flapPivot.userData.isOpen = false;

// ======================================
// 13. FRONT VERTICAL LEATHER STRAPS
// ======================================

function addVerticalStrap(x) {
    addPart(
        new RoundedBoxGeometry(0.19, 1.35, 0.065, 5, 0.025),
        darkLeatherMaterial,
        [x, -0.2, 0.625],
        "Vertical Leather Strap"
    );
}

addVerticalStrap(-1.08);
addVerticalStrap(1.08);

// Premium decorative leather strap edge accents

[-1.08, 1.08].forEach((x, index) => {

    // Left edge accent
    addPart(
        new THREE.BoxGeometry(0.012, 1.18, 0.012),
        edgePaintMaterial,
        [x - 0.075, -0.2, 0.665],
        `Strap ${index + 1} Left Edge Finish`
    );

    // Right edge accent
    addPart(
        new THREE.BoxGeometry(0.012, 1.18, 0.012),
        edgePaintMaterial,
        [x + 0.075, -0.2, 0.665],
        `Strap ${index + 1} Right Edge Finish`
    );
});

// ======================================
// 14. SIDE LEATHER GUSSETS
// ======================================

function addSideGusset(x, side) {
    const gusset = addPart(
        new RoundedBoxGeometry(0.12, 1.2, 0.55, 6, 0.06),
        darkLeatherMaterial,
        [x, -0.18, 0],
        "Side Leather Gusset"
    );

    gusset.rotation.z = side * -0.08;
}

addSideGusset(-1.72, -1);
addSideGusset(1.72, 1);

// ======================================
// 15. IMPROVED DOUBLE LEATHER HANDLES
// ======================================

const handlePoints = [
    [-1.08, 0.55],
    [-1.12, 1.15],
    [-0.94, 1.65],
    [-0.55, 1.93],
    [0, 2.02],
    [0.55, 1.93],
    [0.94, 1.65],
    [1.12, 1.15],
    [1.08, 0.55]
];

function buildHandleCurve(z, heightOffset = 0) {
    const points = handlePoints.map(([x, y]) => {
        return new THREE.Vector3(x, y + heightOffset, z);
    });

    return new THREE.CatmullRomCurve3(
        points,
        false,
        "centripetal",
        0.5
    );
}


function createHandle(z, material, name, radius, heightOffset = 0) {
    const curve = buildHandleCurve(z, heightOffset);

    const geometry = new THREE.TubeGeometry(
        curve,
        100,
        radius,
        20,
        false
    );

    // Smooth, padded leather handle
    geometry.computeVertexNormals();

    const handle = addPart(
        geometry,
        material,
        [0, 0, 0],
        name
    );

    handle.userData.isPaddedLeatherHandle = true;

    return handle;
}


// Rear handle: same appearance as front handle
createHandle(
    -0.25,
    darkLeatherMaterial,
    "Rear Curved Leather Handle",
    0.075,
    0
);

// Front handle: matching leather handle
createHandle(
    0.12,
    darkLeatherMaterial,
    "Front Curved Leather Handle",
    0.075,
    0
);

// ======================================
// 16. HANDLE DECORATIVE STITCHING
// ======================================


function createHandleStitching(z, name) {
    const baseCurve = buildHandleCurve(z, 0);

    const stitchRows = [-0.052, 0.052];
    const totalStitches = 76;
    const stitchMeshes = [];

    stitchRows.forEach((sideOffset, rowIndex) => {
        const stitchPoints = [];

        for (let i = 0; i < totalStitches; i++) {
            const t = 0.035 + (i / (totalStitches - 1)) * 0.93;

            const point = baseCurve.getPoint(t);
            const tangent = baseCurve
                .getTangent(t)
                .normalize();

            const side = new THREE.Vector3(
                -tangent.y,
                tangent.x,
                0
            ).normalize();

            const center = point.clone().add(
                side.clone().multiplyScalar(sideOffset)
            );

            center.z += 0.078;

            const stitchDirection = tangent
                .clone()
                .multiplyScalar(0.018);

            const start = center.clone().sub(
                stitchDirection.clone().multiplyScalar(0.5)
            );

            const end = center.clone().add(
                stitchDirection.clone().multiplyScalar(0.5)
            );

            stitchPoints.push(start, end);
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(
            stitchPoints
        );

        const material = new THREE.LineBasicMaterial({
            color: 0xd9bb94
        });

        const stitches = new THREE.LineSegments(
            geometry,
            material
        );

        stitches.userData.name =
            `${name} - ${rowIndex === 0 ? "Left" : "Right"} Stitch Row`;

        stitches.userData.originalPosition =
            stitches.position.clone();

        handbag.add(stitches);
        parts.push(stitches);
        stitchMeshes.push(stitches);
    });

    return stitchMeshes;
}

// Matching front and rear handle stitching
createHandleStitching(
    0.12,
    "Front Handle Double Stitching"
);

createHandleStitching(
    -0.25,
    "Rear Handle Double Stitching"
);


// Back handle stitching - identical design
createHandleStitching(
    -0.25,
    "Back Handle Fine Stitching"
);

 // ======================================
 // 17. PREMIUM LEATHER HANDLE ATTACHMENT TABS
 // ======================================

function addHandleTab(x, sideName) {

    // Main leather attachment tab
    addPart(
        new RoundedBoxGeometry(0.24, 0.55, 0.12, 8, 0.04),
        leatherMaterial,
        [x, 0.48, 0.68],
        sideName + " Handle Leather Tab"
    );

    // Decorative raised leather centre
    addPart(
        new RoundedBoxGeometry(0.15, 0.39, 0.025, 6, 0.018),
        darkLeatherMaterial,
        [x, 0.48, 0.75],
        sideName + " Tab Centre Detail"
    );

    // Small gold mounting rivets
    function addTabRivet(y, name) {
        addPart(
            new THREE.SphereGeometry(0.025, 16, 12),
            goldMaterial,
            [x, y, 0.775],
            name
        );
    }

    addTabRivet(0.68, sideName + " Upper Gold Rivet");
    addTabRivet(0.28, sideName + " Lower Gold Rivet");

    // Decorative tab stitching
    addDottedSeam([
        new THREE.Vector3(x - 0.085, 0.29, 0.77),
        new THREE.Vector3(x - 0.085, 0.67, 0.77)
    ], sideName + " Left Tab Stitching");

    addDottedSeam([
        new THREE.Vector3(x + 0.085, 0.29, 0.77),
        new THREE.Vector3(x + 0.085, 0.67, 0.77)
    ], sideName + " Right Tab Stitching");
}

addHandleTab(-1.08, "Left");
addHandleTab(1.08, "Right");


// ======================================
// 18. PREMIUM GOLD HANDLE RINGS
// ======================================

function addGoldRing(x, y, z, sideName) {

    // Main polished gold ring
    const ring = addPart(
        new THREE.TorusGeometry(0.105, 0.025, 12, 40),
        goldMaterial,
        [x, y, z],
        sideName + " Gold Handle Ring"
    );

    ring.rotation.set(0, 0, 0);

    // Inner decorative gold ring
    const innerRing = addPart(
        new THREE.TorusGeometry(0.072, 0.009, 8, 32),
        goldDarkMaterial,
        [x, y, z + 0.008],
        sideName + " Inner Gold Ring Detail"
    );

    innerRing.rotation.set(0, 0, 0);
}

// Left and right handle hardware
addGoldRing(-1.08, 0.55, 0.77, "Left");
addGoldRing(1.08, 0.55, 0.77, "Right");

// ======================================
// 19. OVAL GOLD CLASP
// ======================================

const claspBase = addPart(
    new THREE.SphereGeometry(1, 24, 16),
    goldMaterial,
    [0, 0.45, 0.735],
    "Oval Gold Clasp"
);

claspBase.scale.set(0.36, 0.14, 0.045);


const claspHighlight = addPart(
    new THREE.TorusGeometry(0.29, 0.012, 10, 48),
    goldDarkMaterial,
    [0, 0.45, 0.79],
    "Gold Clasp Outer Highlight"
);

// Premium polished gold clasp inner highlight
const claspInnerHighlight = addPart(
    new THREE.TorusGeometry(0.235, 0.006, 8, 48),
    goldMaterial,
    [0, 0.45, 0.805],
    "Gold Clasp Inner Highlight"
);

claspInnerHighlight.scale.set(1.2, 0.48, 0.35);

// Small central polished gold detail
addPart(
    new THREE.SphereGeometry(0.018, 16, 12),
    goldMaterial,
    [0, 0.45, 0.81],
    "Gold Clasp Centre Accent"
);

claspHighlight.scale.set(1.2, 0.48, 0.35);

addPart(
    new RoundedBoxGeometry(0.18, 0.045, 0.035, 4, 0.01),
    goldDarkMaterial,
    [0, 0.45, 0.79],
    "Clasp Horizontal Detail"
);

addPart(
    new RoundedBoxGeometry(0.035, 0.15, 0.035, 4, 0.01),
    goldDarkMaterial,
    [0, 0.45, 0.79],
    "Clasp Vertical Detail"
);

// ======================================
// 20. PADLOCK STRAP
// ======================================

addPart(
    new RoundedBoxGeometry(0.22, 0.55, 0.09, 5, 0.035),
    leatherMaterial,
    [0.78, 0.27, 0.72],
    "Hanging Lock Leather Strap"
);


// ======================================
// 21. PREMIUM GOLD PADLOCK
// ======================================

// Main gold padlock body
addPart(
    new RoundedBoxGeometry(0.19, 0.24, 0.13, 5, 0.035),
    goldMaterial,
    [0.78, 0.0, 0.82],
    "Gold Padlock Body"
);

// Premium padlock side metallic rim
addPart(
    new RoundedBoxGeometry(0.205, 0.255, 0.018, 5, 0.035),
    goldDarkMaterial,
    [0.78, 0.0, 0.748],
    "Padlock Side Metallic Rim"
);

// Lower polished side accent
addPart(
    new THREE.BoxGeometry(0.13, 0.012, 0.012),
    goldMaterial,
    [0.78, -0.105, 0.738],
    "Padlock Lower Side Accent"
);

// Polished front border
const lockBorder = addPart(
    new RoundedBoxGeometry(0.155, 0.205, 0.018, 5, 0.025),
    goldDarkMaterial,
    [0.78, 0.0, 0.895],
    "Padlock Outer Border"
);

// Inner polished gold face
addPart(
    new RoundedBoxGeometry(0.135, 0.185, 0.012, 5, 0.02),
    goldMaterial,
    [0.78, 0.0, 0.908],
    "Padlock Polished Face"
);

// Keyhole upper circular section
addPart(
    new THREE.CircleGeometry(0.026, 24),
    goldDarkMaterial,
    [0.78, 0.025, 0.918],
    "Padlock Keyhole Circle"
);

// Keyhole lower section
addPart(
    new RoundedBoxGeometry(0.025, 0.055, 0.006, 4, 0.008),
    goldDarkMaterial,
    [0.78, -0.018, 0.919],
    "Padlock Keyhole Slot"
);

// Decorative upper rivets
function addLockRivet(x, y, name) {
    addPart(
        new THREE.SphereGeometry(0.012, 16, 12),
        goldDarkMaterial,
        [x, y, 0.921],
        name
    );
}

addLockRivet(0.725, 0.082, "Padlock Upper Left Rivet");
addLockRivet(0.835, 0.082, "Padlock Upper Right Rivet");

// Decorative lower rivets
addLockRivet(0.725, -0.082, "Padlock Lower Left Rivet");
addLockRivet(0.835, -0.082, "Padlock Lower Right Rivet");

// ======================================
// PREMIUM ENGRAVED PADLOCK FACE DETAIL
// ======================================

// Fine engraved oval border
const engravedBorder = addPart(
    new THREE.TorusGeometry(0.065, 0.004, 8, 48),
    goldDarkMaterial,
    [0.78, 0, 0.922],
    "Padlock Engraved Oval Border"
);

engravedBorder.scale.set(1, 1.35, 1);

// Upper decorative gold accent
addPart(
    new THREE.SphereGeometry(0.012, 16, 12),
    goldMaterial,
    [0.78, 0.105, 0.922],
    "Padlock Upper Decorative Accent"
);

// Lower decorative gold accent
addPart(
    new THREE.SphereGeometry(0.012, 16, 12),
    goldMaterial,
    [0.78, -0.105, 0.922],
    "Padlock Lower Decorative Accent"
);

const shackleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.72, 0.1, 0.84),
    new THREE.Vector3(0.72, 0.27, 0.84),
    new THREE.Vector3(0.78, 0.32, 0.84),
    new THREE.Vector3(0.84, 0.27, 0.84),
    new THREE.Vector3(0.84, 0.1, 0.84)
]);

addPart(
    new THREE.TubeGeometry(shackleCurve, 24, 0.025, 8, false),
    goldDarkMaterial,
    [0, 0, 0],
    "Padlock Shackle"
);


// Polished gold shackle highlight
const shackleHighlightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.72, 0.1, 0.868),
    new THREE.Vector3(0.72, 0.27, 0.868),
    new THREE.Vector3(0.78, 0.32, 0.868),
    new THREE.Vector3(0.84, 0.27, 0.868),
    new THREE.Vector3(0.84, 0.1, 0.868)
]);

addPart(
    new THREE.TubeGeometry(
        shackleHighlightCurve,
        32,
        0.008,
        8,
        false
    ),
    goldMaterial,
    [0, 0, 0],
    "Polished Gold Shackle Highlight"
);

// Shackle mounting collars
addPart(
    new THREE.SphereGeometry(0.032, 16, 12),
    goldMaterial,
    [0.72, 0.105, 0.87],
    "Left Shackle Mount"
);

addPart(
    new THREE.SphereGeometry(0.032, 16, 12),
    goldMaterial,
    [0.84, 0.105, 0.87],
    "Right Shackle Mount"
);


// ======================================
// 22. FRONT PANEL STITCHING
// ======================================


function addDottedSeam(points, name) {
    const stitchGeometry = new THREE.CylinderGeometry(
        0.006,
        0.006,
        0.032,
        8
    );

    const segments = [];

    // Preserve existing stitch spacing
    for (let i = 0; i < points.length - 1; i++) {
        const start = points[i];
        const end = points[i + 1];

        const distance = start.distanceTo(end);
        const count = Math.max(1, Math.floor(distance / 0.055));

        for (let j = 0; j < count; j++) {
            const t = j / count;

            const a = start.clone().lerp(end, t);
            const b = start.clone().lerp(
                end,
                Math.min(t + 0.45 / count, 1)
            );

            segments.push({ a, b });
        }
    }

    // Create raised individual thread stitches efficiently
    const stitches = new THREE.InstancedMesh(
        stitchGeometry,
        stitchMaterial,
        segments.length
    );

    const up = new THREE.Vector3(0, 1, 0);
    const direction = new THREE.Vector3();
    const midpoint = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    const matrix = new THREE.Matrix4();

    segments.forEach((segment, index) => {
        direction.subVectors(segment.b, segment.a).normalize();

        midpoint
            .addVectors(segment.a, segment.b)
            .multiplyScalar(0.5);

        quaternion.setFromUnitVectors(up, direction);

        matrix.compose(midpoint, quaternion, scale);

        stitches.setMatrixAt(index, matrix);
    });

    stitches.instanceMatrix.needsUpdate = true;
    stitches.castShadow = true;
    stitches.receiveShadow = true;

    stitches.userData.name = name;
    stitches.userData.originalPosition = stitches.position.clone();

    handbag.add(stitches);
    parts.push(stitches);

    return stitches;
}


 // Left curved flap corner stitching
addDottedSeam([
    new THREE.Vector3(-1.59, 0.43, 0.70),
    new THREE.Vector3(-1.57, 0.28, 0.70),
    new THREE.Vector3(-1.48, 0.19, 0.70),
    new THREE.Vector3(-1.25, 0.16, 0.70)
], "Left Curved Flap Stitching");

// Right curved flap corner stitching
addDottedSeam([
    new THREE.Vector3(1.59, 0.43, 0.70),
    new THREE.Vector3(1.57, 0.28, 0.70),
    new THREE.Vector3(1.48, 0.19, 0.70),
    new THREE.Vector3(1.25, 0.16, 0.70)
], "Right Curved Flap Stitching");


addDottedSeam([
    new THREE.Vector3(-1.48, -0.85, 0.59),
    new THREE.Vector3(-1.48, 0.02, 0.59)
], "Left Panel Stitching");

addDottedSeam([
    new THREE.Vector3(1.48, -0.85, 0.59),
    new THREE.Vector3(1.48, 0.02, 0.59)
], "Right Panel Stitching");

addDottedSeam([
    new THREE.Vector3(-1.5, 0.12, 0.69),
    new THREE.Vector3(1.5, 0.12, 0.69)
], "Flap Stitching");

addDottedSeam([
    new THREE.Vector3(-1.0, -0.82, 0.67),
    new THREE.Vector3(-1.0, 0.12, 0.67)
], "Left Strap Stitching");



addDottedSeam([
    new THREE.Vector3(1.0, -0.82, 0.67),
    new THREE.Vector3(1.0, 0.12, 0.67)
], "Right Strap Stitching");


 // U-shaped lower front panel stitching
// Inner lower panel stitching
addDottedSeam([
    new THREE.Vector3(-1.36, -0.76, 0.622),
    new THREE.Vector3(-1.36, -0.83, 0.622),
    new THREE.Vector3(-1.15, -0.83, 0.622),
    new THREE.Vector3(0, -0.83, 0.622),
    new THREE.Vector3(1.15, -0.83, 0.622),
    new THREE.Vector3(1.36, -0.83, 0.622),
    new THREE.Vector3(1.36, -0.76, 0.622)
], "Front Lower Panel Inner Stitching");

// ======================================
// FRONT LEFT AND RIGHT EDGE STITCHING
// ======================================

addDottedSeam([
    new THREE.Vector3(-1.62, -0.82, 0.61),
    new THREE.Vector3(-1.62, -0.45, 0.61),
    new THREE.Vector3(-1.62, 0.0, 0.61),
    new THREE.Vector3(-1.62, 0.45, 0.61)
], "Left Front Edge Stitching");

addDottedSeam([
    new THREE.Vector3(1.62, -0.82, 0.61),
    new THREE.Vector3(1.62, -0.45, 0.61),
    new THREE.Vector3(1.62, 0.0, 0.61),
    new THREE.Vector3(1.62, 0.45, 0.61)
], "Right Front Edge Stitching");

// ======================================
// FRONT LEATHER EDGE FINISH
// ======================================

addPart(
    new THREE.BoxGeometry(0.025, 1.28, 0.018),
    edgePaintMaterial,
    [-1.65, -0.18, 0.625],
    "Left Front Leather Edge Finish"
);

addPart(
    new THREE.BoxGeometry(0.025, 1.28, 0.018),
    edgePaintMaterial,
    [1.65, -0.18, 0.625],
    "Right Front Leather Edge Finish"
);

// Phase 22 - Parallel inner stitching
addDottedSeam([
    new THREE.Vector3(-1.36, -0.76, 0.622),
    new THREE.Vector3(-1.36, -0.83, 0.622),
    new THREE.Vector3(-1.15, -0.83, 0.622),
    new THREE.Vector3(0, -0.83, 0.622),
    new THREE.Vector3(1.15, -0.83, 0.622),
    new THREE.Vector3(1.36, -0.83, 0.622),
    new THREE.Vector3(1.36, -0.76, 0.622)
], "Front Lower Panel Inner Stitching");


 // Premium double-edge stitching on both front straps

[-1.08, 1.08].forEach((x, index) => {

    // Left edge stitching
    addDottedSeam([
        new THREE.Vector3(x - 0.065, -0.78, 0.678),
        new THREE.Vector3(x - 0.065, 0.08, 0.678)
    ], `Strap ${index + 1} Left Edge Stitching`);

    // Right edge stitching
    addDottedSeam([
        new THREE.Vector3(x + 0.065, -0.78, 0.678),
        new THREE.Vector3(x + 0.065, 0.08, 0.678)
    ], `Strap ${index + 1} Right Edge Stitching`);

});


 // ======================================
 // PHASE 9 - VISIBLE PREMIUM EDGE PIPING
 // ======================================

// Front flap lower edge piping
const flapEdgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.59, 0.43, 0.735),
    new THREE.Vector3(-1.57, 0.24, 0.735),
    new THREE.Vector3(-1.42, 0.16, 0.735),
    new THREE.Vector3(-1.25, 0.16, 0.735),
    new THREE.Vector3(0, 0.16, 0.735),
    new THREE.Vector3(1.25, 0.16, 0.735),
    new THREE.Vector3(1.42, 0.16, 0.735),
    new THREE.Vector3(1.57, 0.24, 0.735),
    new THREE.Vector3(1.59, 0.43, 0.735)
]);

addPart(
    new THREE.TubeGeometry(
        flapEdgeCurve,
        80,
        0.018,
        10,
        false
    ),
    darkLeatherMaterial,
    [0, 0, 0],
    "Visible Front Flap Edge Piping"
);

// ========================================
// PHASE 12: PREMIUM LEATHER EDGE FINISHING
// ========================================

// Front flap edge finishing
const flapEdgeFinish = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.59, 0.43, 0.747),
    new THREE.Vector3(-1.57, 0.24, 0.747),
    new THREE.Vector3(-1.42, 0.16, 0.747),
    new THREE.Vector3(-1.25, 0.16, 0.747),
    new THREE.Vector3(0, 0.16, 0.747),
    new THREE.Vector3(1.25, 0.16, 0.747),
    new THREE.Vector3(1.42, 0.16, 0.747),
    new THREE.Vector3(1.57, 0.24, 0.747),
    new THREE.Vector3(1.59, 0.43, 0.747)
]);

addPart(
    new THREE.TubeGeometry(flapEdgeFinish, 80, 0.009, 8, false),
    edgePaintMaterial,
    [0, 0, 0],
    "Premium Front Flap Edge Paint"
);

// Lower front panel edge finishing
const lowerEdgeFinish = new THREE.LineCurve3(
    new THREE.Vector3(-1.45, -0.83, 0.637),
    new THREE.Vector3(1.45, -0.83, 0.637)
);

addPart(
    new THREE.TubeGeometry(lowerEdgeFinish, 64, 0.008, 8, false),
    edgePaintMaterial,
    [0, 0, 0],
    "Premium Lower Panel Edge Paint"
);

// Lower front panel edge piping
const lowerEdgeCurve = new THREE.LineCurve3(
    new THREE.Vector3(-1.45, -0.83, 0.625),
    new THREE.Vector3(1.45, -0.83, 0.625)
);

addPart(
    new THREE.TubeGeometry(
        lowerEdgeCurve,
        64,
        0.016,
        8,
        false
    ),
    darkLeatherMaterial,
    [0, 0, 0],
    "Visible Lower Front Edge Piping"
);

// ======================================
// REAR PANEL - PREMIUM LEATHER POCKET
// ======================================

addPart(
    new RoundedBoxGeometry(2.25, 0.55, 0.075, 8, 0.035),
    darkLeatherMaterial,
    [0, -0.38, -0.525],
    "Rear Leather Pocket"
);

// Pocket top finishing strip
addPart(
    new RoundedBoxGeometry(2.25, 0.09, 0.045, 6, 0.02),
    leatherMaterial,
    [0, -0.105, -0.57],
    "Rear Pocket Top Leather Trim"
);

// Premium rear pocket gold corner rivets

addPart(
    new THREE.SphereGeometry(0.018, 16, 12),
    goldMaterial,
    [-1.02, -0.105, -0.605],
    "Rear Pocket Left Gold Rivet"
);

addPart(
    new THREE.SphereGeometry(0.018, 16, 12),
    goldMaterial,
    [1.02, -0.105, -0.605],
    "Rear Pocket Right Gold Rivet"
);

// Fine rear pocket leather edge finish
const rearPocketEdge = new THREE.LineCurve3(
    new THREE.Vector3(-1.02, -0.65, -0.615),
    new THREE.Vector3(1.02, -0.65, -0.615)
);

addPart(
    new THREE.TubeGeometry(rearPocketEdge, 48, 0.009, 8, false),
    edgePaintMaterial,
    [0, 0, 0],
    "Rear Pocket Premium Edge Finish"
);

// Rear pocket stitching
addDottedSeam([
    new THREE.Vector3(-1.05, -0.65, -0.57),
    new THREE.Vector3(-1.05, -0.17, -0.57),
    new THREE.Vector3(1.05, -0.17, -0.57),
    new THREE.Vector3(1.05, -0.65, -0.57)
], "Rear Pocket Decorative Stitching");

// Rear panel vertical decorative seams
addDottedSeam([
    new THREE.Vector3(-1.48, -0.85, -0.505),
    new THREE.Vector3(-1.48, 0.30, -0.505)
], "Rear Left Panel Stitching");

addDottedSeam([
    new THREE.Vector3(1.48, -0.85, -0.505),
    new THREE.Vector3(1.48, 0.30, -0.505)
], "Rear Right Panel Stitching");

// ======================================
// 23. FRONT PANEL VERTICAL SEAMS
// ======================================

function addVerticalSeam(x) {
    const curve = new THREE.LineCurve3(
        new THREE.Vector3(x, -0.93, 0.59),
        new THREE.Vector3(x, 0.08, 0.59)
    );

    addPart(
        new THREE.TubeGeometry(curve, 32, 0.009, 5, false),
        darkLeatherMaterial,
        [0, 0, 0],
        "Vertical Leather Seam"
    );
}

addVerticalSeam(-0.65);
addVerticalSeam(0.65);

// ======================================
// 24. SIDE EDGE PIPING
// ======================================

function addSidePiping(x) {
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, -0.95, 0.25),
        new THREE.Vector3(x * 1.03, -0.5, 0.35),
        new THREE.Vector3(x * 1.04, 0.1, 0.35),
        new THREE.Vector3(x, 0.58, 0.3)
    ]);

    addPart(
        new THREE.TubeGeometry(curve, 32, 0.018, 6, false),
        darkLeatherMaterial,
        [0, 0, 0],
        "Side Leather Piping"
    );
}


 // ======================================
 // PREMIUM LEFT AND RIGHT SIDE PANELS
 // ======================================

function addSidePanelDetail(x, sideName, side) {

    // Layered leather side panel
    addPart(
        new RoundedBoxGeometry(
            0.045,
            0.88,
            0.42,
            8,
            0.045
        ),
        leatherMaterial,
        [x, -0.18, 0],
        sideName + " Layered Leather Panel"
    );

    // Inner raised leather section
    addPart(
        new RoundedBoxGeometry(
            0.035,
            0.67,
            0.29,
            8,
            0.035
        ),
        darkLeatherMaterial,
        [x + side * 0.035, -0.18, 0],
        sideName + " Inner Leather Detail"
    );

    // Decorative stitching around the panel
    const stitchX = x + side * 0.058;

    addDottedSeam([
        new THREE.Vector3(stitchX, -0.56, -0.16),
        new THREE.Vector3(stitchX, -0.56, 0.16),
        new THREE.Vector3(stitchX, 0.20, 0.16),
        new THREE.Vector3(stitchX, 0.20, -0.16),
        new THREE.Vector3(stitchX, -0.56, -0.16)
    ], sideName + " Side Panel Stitching");

    // Vertical centre seam
    addDottedSeam([
        new THREE.Vector3(stitchX, -0.45, 0),
        new THREE.Vector3(stitchX, 0.08, 0)
    ], sideName + " Centre Stitching");

    // Curved side edge piping
    const edgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(stitchX, -0.62, -0.22),
        new THREE.Vector3(stitchX, -0.48, -0.27),
        new THREE.Vector3(stitchX, 0.10, -0.27),
        new THREE.Vector3(stitchX, 0.28, -0.18)
    ]);

    addPart(
        new THREE.TubeGeometry(
            edgeCurve,
            32,
            0.012,
            6,
            false
        ),
        darkLeatherMaterial,
        [0, 0, 0],
        sideName + " Curved Edge Piping"
    );
}

addSidePanelDetail(-1.79, "Left", -1);
addSidePanelDetail(1.79, "Right", 1);

// Premium horizontal side-panel stitching

[-1.79, 1.79].forEach((x, index) => {

    const sideOffset = x < 0 ? -0.065 : 0.065;

    addDottedSeam([
        new THREE.Vector3(
            x + sideOffset,
            -0.32,
            -0.17
        ),
        new THREE.Vector3(
            x + sideOffset,
            -0.32,
            0.17
        )
    ], `Side Panel ${index + 1} Horizontal Stitching`);
});

// ======================================
// 25. BASE LEATHER DETAIL
// ======================================

addPart(
    new RoundedBoxGeometry(3.15, 0.1, 0.85, 6, 0.035),
    darkLeatherMaterial,
    [0, -1.08, 0],
    "Reinforced Leather Base"
);

// Premium reinforced base perimeter stitching

addDottedSeam([
    new THREE.Vector3(-1.38, -1.025, 0.44),
    new THREE.Vector3(1.38, -1.025, 0.44)
], "Front Base Reinforcement Stitching");

addDottedSeam([
    new THREE.Vector3(-1.38, -1.025, -0.44),
    new THREE.Vector3(1.38, -1.025, -0.44)
], "Rear Base Reinforcement Stitching");

// ======================================
// 25.5 LUXURY GOLD PROTECTIVE FEET
// ======================================


function addGoldFoot(x, z, name) {

    // Main rounded gold foot
    addPart(
        new THREE.CylinderGeometry(0.065, 0.075, 0.07, 20),
        goldMaterial,
        [x, -1.16, z],
        name
    );

    // Decorative gold top rim
    const rim = addPart(
        new THREE.TorusGeometry(0.055, 0.009, 8, 20),
        goldDarkMaterial,
        [x, -1.122, z],
        name + " Gold Rim"
    );

    rim.rotation.x = Math.PI / 2;

    // Fine polished inner highlight
    const highlight = addPart(
        new THREE.TorusGeometry(0.038, 0.004, 8, 24),
        goldMaterial,
        [x, -1.12, z],
        name + " Inner Polished Highlight"
    );

    highlight.rotation.x = Math.PI / 2;
}



// Four protective feet
addGoldFoot(-1.22, 0.30, "Front Left Gold Foot");
addGoldFoot(1.22, 0.30, "Front Right Gold Foot");

addGoldFoot(-1.22, -0.30, "Rear Left Gold Foot");
addGoldFoot(1.22, -0.30, "Rear Right Gold Foot");

// ======================================
// ATTACH FRONT FLAP DETAILS TO HINGE
// ======================================

const flapPartNames = new Set([
    "Left Curved Flap Stitching",
    "Right Curved Flap Stitching",
    "Flap Stitching",
    "Visible Front Flap Edge Piping",
    "Premium Front Flap Edge Paint",

    "Oval Gold Clasp",
    "Gold Clasp Outer Highlight",
    "Gold Clasp Inner Highlight",
    "Gold Clasp Centre Accent",
    "Clasp Horizontal Detail",
    "Clasp Vertical Detail"
]);



// ======================================
// PREMIUM HANDBAG INTERIOR LINING
// ======================================

const liningMaterial = new THREE.MeshStandardMaterial({
    color: 0xb99b78,
    roughness: 0.88,
    metalness: 0
});

const interiorMaterial = new THREE.MeshStandardMaterial({
    color: 0x39251d,
    roughness: 0.92
});

const interiorGroup = new THREE.Group();
interiorGroup.name = "Handbag Interior";
handbag.add(interiorGroup);

// Interior bottom lining
const interiorFloor = new THREE.Mesh(
    new RoundedBoxGeometry(3.15, 0.045, 0.72, 6, 0.02),
    liningMaterial
);

interiorFloor.position.set(0, -0.91, 0);
interiorGroup.add(interiorFloor);

// Left interior lining wall
const innerLeftWall = new THREE.Mesh(
    new RoundedBoxGeometry(0.035, 1.42, 0.72, 4, 0.015),
    liningMaterial
);

innerLeftWall.position.set(-1.65, -0.13, 0);
interiorGroup.add(innerLeftWall);

// Right interior lining wall
const innerRightWall = new THREE.Mesh(
    new RoundedBoxGeometry(0.035, 1.42, 0.72, 4, 0.015),
    liningMaterial
);

innerRightWall.position.set(1.65, -0.13, 0);
interiorGroup.add(innerRightWall);

// Inner front lining wall
const innerFrontWall = new THREE.Mesh(
    new RoundedBoxGeometry(3.22, 1.42, 0.035, 4, 0.015),
    liningMaterial
);

innerFrontWall.position.set(0, -0.13, 0.365);
interiorGroup.add(innerFrontWall);

// Inner rear lining wall
const innerRearWall = new THREE.Mesh(
    new RoundedBoxGeometry(3.22, 1.42, 0.035, 4, 0.015),
    liningMaterial
);

innerRearWall.position.set(0, -0.13, -0.365);
interiorGroup.add(innerRearWall);

// Premium interior rear pocket
const innerPocket = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.32, 0.025, 5, 0.012),
    interiorMaterial
);

innerPocket.position.set(0, -0.35, -0.335);
interiorGroup.add(innerPocket);

// Interior pocket upper trim
const pocketTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.025, 0.018),
    goldDarkMaterial
);

pocketTrim.position.set(0, -0.18, -0.315);
interiorGroup.add(pocketTrim);

// Enable shadows and register interior parts
interiorGroup.traverse((object) => {

    if (object.isMesh) {

        object.castShadow = true;
        object.receiveShadow = true;

        object.userData.name =
            "Interior " + object.uuid;

        object.userData.originalPosition =
            object.position.clone();

        parts.push(object);
    }

});



// ======================================
// PREMIUM ANIMATED TOP ZIPPER
// ======================================

const zipperMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b713e,
    metalness: 0.85,
    roughness: 0.3
});

const zipperFabricMaterial = new THREE.MeshStandardMaterial({
    color: 0x38241b,
    roughness: 0.85
});

const zipperGroup = new THREE.Group();
zipperGroup.name = "Top Zipper Mechanism";
handbag.add(zipperGroup);

// Separate movable zipper rows
const zipperRows = [];

[-0.34, 0.34].forEach((z, row) => {

    const rowGroup = new THREE.Group();
    rowGroup.position.set(0, 0, z);
    zipperGroup.add(rowGroup);

    const track = new THREE.Mesh(
        new THREE.BoxGeometry(2.48, 0.035, 0.055),
        zipperFabricMaterial
    );

    track.position.set(0, 0.79, 0);
    rowGroup.add(track);

    for (let i = 0; i < 40; i++) {

        const x = -1.19 + i * 0.061;

        const tooth = new THREE.Mesh(
            new RoundedBoxGeometry(
                0.035, 0.035, 0.025, 3, 0.008
            ),
            zipperMaterial
        );

        tooth.position.set(x, 0.815, 0);
        tooth.castShadow = true;
        rowGroup.add(tooth);
    }

    zipperRows.push(rowGroup);
});

// Zipper slider
const zipperSlider = new THREE.Mesh(
    new RoundedBoxGeometry(0.13, 0.075, 0.09, 5, 0.018),
    goldMaterial
);

zipperSlider.position.set(-1.15, 0.85, 0);
zipperGroup.add(zipperSlider);

// Gold zipper pull
const zipperPull = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.012, 8, 24),
    goldMaterial
);

zipperPull.position.set(-1.15, 0.91, 0);
zipperGroup.add(zipperPull);

// Save original positions
zipperGroup.userData.rows = zipperRows;
zipperGroup.userData.slider = zipperSlider;
zipperGroup.userData.pull = zipperPull;
zipperGroup.userData.isOpen = false;

zipperGroup.traverse((object) => {
    if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
    }
});

// ======================================
// HINGED LEATHER TOP COVER
// ======================================

const topCoverPivot = new THREE.Group();

topCoverPivot.name = "Hinged Leather Top Cover";
topCoverPivot.position.set(0, 0.73, -0.39);

handbag.add(topCoverPivot);

const topCover = new THREE.Mesh(
    new RoundedBoxGeometry(3.25, 0.045, 0.78, 8, 0.025),
    leatherMaterial
);

topCover.position.set(0, 0, 0.39);

topCover.castShadow = true;
topCover.receiveShadow = true;

topCoverPivot.add(topCover);

// ======================================
// HANDBAG OPEN / CLOSE ANIMATION
// ======================================

let handbagIsOpen = false;

function toggleHandbagOpening() {

    handbagIsOpen = !handbagIsOpen;

       // ======================================
        // CAMERA ANIMATION FOR INTERIOR VIEW
        // ======================================

        gsap.to(camera.position, {
            x: 0,
            y: handbagIsOpen ? 8.5 : 0.55,
            z: handbagIsOpen ? 0 : 8,
            duration: 1.5,
            ease: "power3.inOut"
        });

        gsap.to(controls.target, {
            x: 0,
            y: handbagIsOpen ? -0.15 : 0.3,
            z: 0,
            duration: 1.5,
            ease: "power3.inOut"
        });
        const targetFlapRotation = handbagIsOpen
            ? -Math.PI / 2
            : 0;

    // Animate the hinged front flap
    gsap.to(flapPivot.rotation, {
        x: targetFlapRotation,
        duration: 1.2,
        ease: "power3.inOut"
    });

    // Animate the hinged leather top cover
    gsap.to(topCoverPivot.rotation, {
        x: handbagIsOpen ? -Math.PI / 2 : 0,
        duration: 1.2,
        ease: "power3.inOut"
    });

    // Animate zipper tracks apart
    zipperRows.forEach((row, index) => {

        const targetZ = handbagIsOpen
            ? (index === 0 ? -0.58 : 0.58)
            : (index === 0 ? -0.34 : 0.34);

        gsap.to(row.position, {
            z: targetZ,
            duration: 1,
            ease: "power2.inOut"
        });
    });

    // Move the zipper slider
    gsap.to(zipperSlider.position, {
        x: handbagIsOpen ? 1.15 : -1.15,
        duration: 1,
        ease: "power2.inOut"
    });

    // Move the gold zipper pull
    gsap.to(zipperPull.position, {
        x: handbagIsOpen ? 1.15 : -1.15,
        duration: 1,
        ease: "power2.inOut"
    });
}

// ======================================
// 26. AUTO ROTATION CONTROL
// ======================================

let autoRotate = true;
let exploded = false;

const rotateButton = document.getElementById("rotate-button");
const explodeButton = document.getElementById("explode-button");
const resetButton = document.getElementById("reset-button");

if (rotateButton) {
    rotateButton.addEventListener("click", () => {
        autoRotate = !autoRotate;
        rotateButton.textContent = autoRotate ? "PAUSE" : "ROTATE";
    });
}

// ======================================
// OPEN / CLOSE BUTTON EVENT
// ======================================

const openBagButton = document.getElementById("open-bag-button");

if (openBagButton) {
    openBagButton.addEventListener("click", () => {
        toggleHandbagOpening();

        openBagButton.textContent = handbagIsOpen
            ? "CLOSE BAG"
            : "OPEN BAG";
    });
}

// ======================================
// 27. EXPLODED VIEW ANIMATION
// ======================================

if (explodeButton) {
    explodeButton.addEventListener("click", () => {
        exploded = !exploded;

        parts.forEach((part, index) => {
            const original = part.userData.originalPosition;

            const direction = new THREE.Vector3(
                (index % 3 - 1) * 0.65,
                (index % 2 === 0 ? 1 : -1) * 0.45,
                index % 2 === 0 ? 0.8 : -0.5
            );

            gsap.to(part.position, {
                x: exploded ? original.x + direction.x : original.x,
                y: exploded ? original.y + direction.y : original.y,
                z: exploded ? original.z + direction.z : original.z,
                duration: 1.1,
                ease: "power3.inOut"
            });
        });

        explodeButton.textContent = exploded
            ? "ASSEMBLE PARTS"
            : "EXPLORE PARTS";
    });
}

// ======================================
// 28. RESET VIEW
// ======================================

if (resetButton) {
    resetButton.addEventListener("click", () => {
        exploded = false;
        autoRotate = true;

        if (explodeButton) explodeButton.textContent = "EXPLORE PARTS";
        if (rotateButton) rotateButton.textContent = "PAUSE";

        parts.forEach((part) => {
            const original = part.userData.originalPosition;

            gsap.to(part.position, {
                x: original.x,
                y: original.y,
                z: original.z,
                duration: 1,
                ease: "power3.inOut"
            });
        });

        gsap.to(handbag.rotation, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1
        });

        gsap.to(camera.position, {
            x: 0,
            y: 0.55,
            z: 8,
            duration: 1
        });

        controls.target.set(0, 0.3, 0);
    });
}

// ======================================
// 29. SCROLL STORY ANIMATIONS
// ======================================

gsap.utils.toArray(".story-section").forEach((section) => {
    const content = section.querySelector(".story-content");
    const visual = section.querySelector(".story-visual");

    if (content) {
        gsap.from(content, {
            opacity: 0,
            x: -50,
            duration: 1,
            scrollTrigger: {
                trigger: section,
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        });
    }

    if (visual) {
        gsap.from(visual, {
            opacity: 0,
            x: 50,
            duration: 1,
            scrollTrigger: {
                trigger: section,
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        });
    }
});

// ======================================
// 30. ANIMATION LOOP
// ======================================

function animate() {
    requestAnimationFrame(animate);

    if (autoRotate && !exploded) {
        handbag.rotation.y += 0.0025;
    }

    controls.update();
    renderer.render(scene, camera);
}

animate();

// ======================================
// 31. RESPONSIVE RESIZE
// ======================================

window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});
