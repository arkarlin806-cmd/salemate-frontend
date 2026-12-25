// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import App from './App';
// import './index.css';
// import { CartProvider } from './context/CartContext';

// ReactDOM.createRoot(
//     document.getElementById('root')!
// ).render(
//     <React.StrictMode>
//         <CartProvider>
//             <App />
//         </CartProvider>
//     </React.StrictMode>
// );

import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import './index.css';

import { CartProvider } from './context/CartContext';
import {
    BusinessSettingsProvider,
} from './context/BusinessSettingsContext';

ReactDOM.createRoot(
    document.getElementById('root')!
).render(
    <React.StrictMode>
        <BusinessSettingsProvider>
            <CartProvider>
                <App />
            </CartProvider>
        </BusinessSettingsProvider>
    </React.StrictMode>
);
