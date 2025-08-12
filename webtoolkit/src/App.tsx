import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import JsonYamlTool from './components/JsonYamlTool';
import Base64Tool from './components/Base64Tool.tsx';
import HashTool from './components/HashTool';
import UrlTool from './components/UrlTool';
import JwtTool from './components/JwtTool';
import RegexTool from './components/RegexTool';
import ColorTool from './components/ColorTool.tsx';
import LayoutTool from './components/LayoutTool.tsx';
import CSSTools from './components/CSSTools.tsx';
import HtmlTool from './components/HtmlTool.tsx';
import WebUtilsTool from './components/WebUtilsTool.tsx';

const tabs = [
  { id: 'jsonyaml', label: 'JSON ↔ YAML', icon: '🔄', component: <JsonYamlTool /> },
  { id: 'base64', label: 'Base64', icon: '📝', component: <Base64Tool /> },
  { id: 'hash', label: 'Hash Generator', icon: '#️⃣', component: <HashTool /> },
  { id: 'url', label: 'URL Encoder', icon: '🔗', component: <UrlTool /> },
  { id: 'jwt', label: 'JWT Decoder', icon: '🔑', component: <JwtTool /> },
  { id: 'regex', label: 'Regex Tester', icon: '🎯', component: <RegexTool /> },
  { id: 'color', label: 'Color Converter', icon: '🎨', component: <ColorTool /> },
  { id: 'layout', label: 'Layout Generator', icon: '📐', component: <LayoutTool /> },
  { id: 'css', label: 'CSS Tools', icon: '💻', component: <CSSTools /> },
  { id: 'html', label: 'HTML Tools', icon: '🌐', component: <HtmlTool /> },
  { id: 'webutils', label: 'Web Utils', icon: '🛠️', component: <WebUtilsTool /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('jsonyaml');

  return (
    <div className="app-container">
      <motion.h1
        className="app-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        🛠 Web ToolKit
      </motion.h1>

      <nav className="tabs-container">
        {tabs.map(({ id, label, icon }) => (
          <motion.button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`tab-button ${activeTab === id ? 'active' : ''}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="tab-icon">{icon}</span>
            {label}
          </motion.button>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          className="tool-wrapper"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {tabs.find((t) => t.id === activeTab)?.component}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
