
// import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import Register from './pages/Register';
// import EmailVerified from './pages/EmailVerified';
// import Login from './pages/Login';
// import ForgotPassword from './pages/ForgotPassword';
// import OrderManagement from './pages/orders/OrderManagement';
// import OrderDetails from './pages/orders/OrderDetails';
// import CategoryManagement from './pages/admin/categories/CategoryManagement';
// import CategoryDetails from './pages/admin/categories/CategoryDetails';
// import ProductManagement from './pages/admin/products/ProductManagement';
// import ProductForm from './pages/admin/products/ProductForm';
// import Products from './pages/store/Products';
// import ProductDetails from './pages/store/ProductDetails';
// import ShoppingCart from './pages/store/ShoppingCart';
// import Checkout from './pages/store/Checkout';
// import DeliveryServices from './pages/admin/DeliveryServices';
// import DeliveryTownships from './pages/admin/DeliveryTownships';
// import InventoryManagement from './pages/admin/InventoryManagement';
// import DeliveryRates from './pages/admin/DeliveryRates';
// import AdminLayout from './layouts/AdminLayout';
// import AdminDashboard from './pages/admin/AdminDashboard';
// import CustomerManagement from './pages/admin/customers/CustomerManagement';
// import CustomerDetails from './pages/admin/customers/CustomerDetails';

// import UserManagement from './pages/admin/users/UserManagement';
// import UserDetails from './pages/admin/users/UserDetails';
// import Home from './pages/Home';
// function App() {
//     return (
//         <BrowserRouter>
//             <Routes>
//                 <Route path="/register" element={<Register />} />
//                 <Route path="/email-verified" element={<EmailVerified />} />
//                 <Route path="/login" element={<Login />} />
//                 <Route path="/forgot-password" element={<ForgotPassword />}/>
                
//                 <Route path="/products" element={<Products />} />
//                 <Route path="/products/:slug" element={<ProductDetails />} />
//                 <Route path="/cart" element={<ShoppingCart />} />
//                 <Route path="/checkout" element={<Checkout />} />
//                 <Route path="/" element={<Home />} />

//                 <Route path="/admin" element={<AdminLayout />}>
//                     <Route index element={<AdminDashboard />} />

//                     <Route path="orders" element={<OrderManagement />} />
//                     <Route path="orders/:id" element={<OrderDetails />} />
//                     <Route path="categories" element={<CategoryManagement />} />
//                     <Route  path="categories/:id" element={<CategoryDetails />}/>
//                     <Route path="products" element={<ProductManagement />} />
//                     <Route path="products/create" element={<ProductForm />} />
//                     <Route path="products/:id/edit" element={<ProductForm />} />

//                     <Route path="inventory" element={<InventoryManagement />} />
//                     <Route path="delivery-services" element={<DeliveryServices />} />
//                     <Route path="delivery-townships" element={<DeliveryTownships />} />
//                     <Route path="delivery-rates" element={<DeliveryRates />} />

//                     <Route path="customers" element={<CustomerManagement />} />
//                     <Route path="customers/:id" element={<CustomerDetails />} />

//                     <Route path="users" element={<UserManagement />} />
//                     <Route path="users/:id" element={<UserDetails />} />
//                 </Route>
                
//             </Routes>

//         </BrowserRouter>                                                                                                                                                                                                             
//     );
// }

// export default App;
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Auth
import Register from './pages/Register';
import EmailVerified from './pages/EmailVerified';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';

// User Layout
import UserLayout from './layouts/UserLayout';

// User Pages
import Home from './pages/Home';
import Products from './pages/store/Products';
import ProductDetails from './pages/store/ProductDetails';
import ShoppingCart from './pages/store/ShoppingCart';
import Checkout from './pages/store/Checkout';
import MyOrders from './pages/orders/MyOrders';
import OrderShow from './pages/orders/OrderShow';

// Admin Layout
import AdminLayout from './layouts/AdminLayout';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

import OrderManagement from './pages/orders/OrderManagement';
import OrderDetails from './pages/orders/OrderDetails';

import CategoryManagement from './pages/admin/categories/CategoryManagement';
import CategoryDetails from './pages/admin/categories/CategoryDetails';

import ProductManagement from './pages/admin/products/ProductManagement';
import ProductForm from './pages/admin/products/ProductForm';

import InventoryManagement from './pages/admin/InventoryManagement';
import DeliveryServices from './pages/admin/DeliveryServices';
import DeliveryTownships from './pages/admin/DeliveryTownships';
import DeliveryRates from './pages/admin/DeliveryRates';

import CustomerManagement from './pages/admin/customers/CustomerManagement';
import CustomerDetails from './pages/admin/customers/CustomerDetails';

import UserManagement from './pages/admin/users/UserManagement';
import UserDetails from './pages/admin/users/UserDetails';
import TelegramConnections from './pages/admin/TelegramConnections';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Authentication */}
                <Route path="/register" element={<Register />} />
                <Route path="/email-verified" element={<EmailVerified />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* User Website */}
                <Route element={<UserLayout />}>
                    <Route path="/" element={<Home />} />

                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:slug" element={<ProductDetails />} />

                    <Route path="/cart" element={<ShoppingCart />} />
                    <Route path="/checkout" element={<Checkout />} />

                    <Route path="/orders" element={<MyOrders />} />
                    <Route path="/orders/:id" element={<OrderShow />} />
                </Route>

                {/* Admin Dashboard */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />

                    <Route path="orders" element={<OrderManagement />} />
                    <Route path="orders/:id" element={<OrderDetails />} />

                    <Route path="categories" element={<CategoryManagement />} />
                    <Route path="categories/:id" element={<CategoryDetails />} />

                    <Route path="products" element={<ProductManagement />} />
                    <Route path="products/create" element={<ProductForm />} />
                    <Route path="products/:id/edit" element={<ProductForm />} />

                    <Route path="inventory" element={<InventoryManagement />} />

                    <Route path="delivery-services" element={<DeliveryServices />} />
                    <Route path="delivery-townships" element={<DeliveryTownships />} />
                    <Route path="delivery-rates" element={<DeliveryRates />} />

                    <Route path="customers" element={<CustomerManagement />} />
                    <Route path="customers/:id" element={<CustomerDetails />} />

                    <Route path="users" element={<UserManagement />} />
                    <Route path="users/:id" element={<UserDetails />} />

                    <Route path="telegram-connections" element={<TelegramConnections />}/>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;