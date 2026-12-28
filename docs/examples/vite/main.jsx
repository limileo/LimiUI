import React from 'react';
import { createRoot } from 'react-dom/client';
import 'limiui/styles.css';
import 'limiui/blocks.css';
import './theme.css';
import Demo from './Demo.jsx';

createRoot(document.getElementById('root')).render(<Demo />);
