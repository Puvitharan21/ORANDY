const fs = require('fs');
const path = require('path');

const files = [
    'AdminLogin.jsx',
    'AdminDashboard.jsx',
    'AdminSettings.jsx'
];

const replacements = [
    // Backgrounds and Gradients
    { from: /backgroundColor: '#f0fdf4'/g, to: "backgroundColor: '#f8fafc'" },
    { from: /radial-gradient\(at 0% 0%, #dcfce7 0, transparent 50%\), radial-gradient\(at 100% 100%, #86efac 0, transparent 50%\)/g, to: "radial-gradient(at 0% 0%, #ffffff 0, transparent 50%), radial-gradient(at 100% 100%, #cbd5e1 0, transparent 50%)" },
    
    // Glassmorphism Tweaks
    { from: /backgroundColor: 'rgba\(255, 255, 255, 0\.8\)'/g, to: "backgroundColor: 'rgba(255, 255, 255, 0.4)'" },
    { from: /backgroundColor: 'rgba\(255, 255, 255, 0\.65\)'/g, to: "backgroundColor: 'rgba(255, 255, 255, 0.4)'" },
    { from: /backdropFilter: 'blur\(20px\)'/g, to: "backdropFilter: 'blur(32px)'" },
    { from: /backdropFilter: 'blur\(16px\)'/g, to: "backdropFilter: 'blur(32px)'" },
    { from: /WebkitBackdropFilter: 'blur\(16px\)'/g, to: "WebkitBackdropFilter: 'blur(32px)'" },
    { from: /border: '1px solid rgba\(255, 255, 255, 0\.5\)'/g, to: "border: '1px solid rgba(255, 255, 255, 0.8)'" },
    { from: /border: '1px solid rgba\(255, 255, 255, 0\.7\)'/g, to: "border: '1px solid rgba(255, 255, 255, 0.8)'" },
    { from: /boxShadow: '0 25px 50px -12px rgba\(21, 128, 61, 0\.15\)'/g, to: "boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15), inset 0 0 20px rgba(255, 255, 255, 0.5)'" },
    { from: /boxShadow: '0 10px 25px -5px rgba\(22, 163, 74, 0\.3\)'/g, to: "boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)'" },
    { from: /boxShadow: '0 10px 20px -5px rgba\(22, 163, 74, 0\.4\)'/g, to: "boxShadow: '0 10px 20px -5px rgba(0, 0, 0, 0.2)'" },
    { from: /boxShadow: '0 8px 16px -4px rgba\(22, 163, 74, 0\.3\)'/g, to: "boxShadow: '0 8px 16px -4px rgba(0, 0, 0, 0.2)'" },
    
    // Greens to Blacks / Monochromes
    { from: /#16a34a/g, to: "#0F172A" }, // Primary green to slate-900
    { from: /#15803d/g, to: "#000000" }, // Hover green to pure black
    { from: /#14532d/g, to: "#000000" }, // Dark green text to black
    { from: /#166534/g, to: "#475569" }, // Medium green text to slate-600
    { from: /#dcfce7/g, to: "#e2e8f0" }, // Light green bg to slate-200
    { from: /#00B14F/g, to: "#0F172A" }, // Orady brand green to slate-900
    
    // Status Badges (Monochrome instead of colorful)
    { from: /color: '#166534', dot: '#22c55e'/g, to: "color: '#0F172A', dot: '#0F172A'" }, // Active
    { from: /bg: '#eff6ff', color: '#1e40af', dot: '#3b82f6'/g, to: "bg: '#f1f5f9', color: '#475569', dot: '#475569'" }, // Pending
    
    // Misc
    { from: /border: '2px solid #dcfce7'/g, to: "border: '2px solid #e2e8f0'" }
];

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (!fs.existsSync(filePath)) {
        console.log(`Skipping ${file} - not found.`);
        return;
    }
    let content = fs.readFileSync(filePath, 'utf8');
    
    if (file === 'AdminDashboard.jsx') {
        if (!content.includes('radial-gradient(at 0% 0%, #ffffff 0')) {
            content = content.replace(
                "backgroundColor: '#F8FAFC'",
                "backgroundColor: '#F8FAFC', backgroundImage: 'radial-gradient(at 0% 0%, #ffffff 0, transparent 50%), radial-gradient(at 100% 100%, #cbd5e1 0, transparent 50%)'"
            );
        }
    }

    replacements.forEach(r => {
        content = content.replace(r.from, r.to);
    });
    
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${file}`);
});
