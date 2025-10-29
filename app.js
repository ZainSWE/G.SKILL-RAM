const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

let model;
const loader = new THREE.GLTFLoader();

// Section configuration: which side each section's card is on
const sectionConfig = [
    { section: 0, cardSide: 'center' },  // Hero
    { section: 1, cardSide: 'left' },    // About
    { section: 2, cardSide: 'right' },   // Specs
    { section: 3, cardSide: 'left' },    // Features
    { section: 4, cardSide: 'right' },   // Champions
    { section: 5, cardSide: 'left' },    // Compatibility
    { section: 6, cardSide: 'right' }    // CTA
];

loader.load(
    'components/ram.glb',
    function(gltf) {
        model = gltf.scene;
        model.scale.set(.8, .8, .8);
        model.rotation.x = 0.3;
        model.rotation.y = 0.3;
        scene.add(model);
        updateModelPosition();
        console.log('Model loaded successfully!');
    },
    function(xhr) {
        console.log((xhr.loaded / xhr.total * 100) + '% loaded');
    },
    function(error) {
        console.error('Error loading model:', error);
    }
);

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 5, 5);
scene.add(light);

const light2 = new THREE.DirectionalLight(0xffffff, 1);
light2.position.set(-5, -5, -5);
scene.add(light2);

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

camera.position.z = 6;

function updateModelPosition() {
    if (!model) return;
    
    const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    const totalSections = sectionConfig.length;
    const currentSection = Math.floor(scrollPercent * totalSections);
    const sectionProgress = (scrollPercent * totalSections) - currentSection;
    
    // Get current and next section configuration
    const current = sectionConfig[Math.min(currentSection, totalSections - 1)];
    const next = sectionConfig[Math.min(currentSection + 1, totalSections - 1)];
    
    // Determine X position based on card side
    let targetX = 0;
    let currentX = 0;
    let nextX = 0;
    
    // Position model opposite to where cards are
    if (current.cardSide === 'left') {
        currentX = 3;  // Model on right
    } else if (current.cardSide === 'right') {
        currentX = -3; // Model on left
    } else {
        currentX = 0;    // Model in center
    }
    
    if (next.cardSide === 'left') {
        nextX = 3;
    } else if (next.cardSide === 'right') {
        nextX = -3;
    } else {
        nextX = 0;
    }
    
    // Smooth transition between positions
    targetX = currentX + (nextX - currentX) * sectionProgress;
    model.position.x = targetX;
    
    // Vertical position
    model.position.y = scrollPercent - 1.5;
    
    // Rotation based on scroll
    model.rotation.y = scrollPercent * Math.PI * 4;
    model.rotation.x = 0.3 + scrollPercent * Math.PI * 2;
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('scroll', updateModelPosition);

function animate() {
    requestAnimationFrame(animate);
    
    if (model) {
        model.rotation.y += 0.003;
    }
    
    renderer.render(scene, camera);
}

animate();
console.log('3D scene initialized!');