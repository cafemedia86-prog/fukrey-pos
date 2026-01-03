import React, { createContext, useContext, useState, useEffect } from 'react';

const OutletContext = createContext();

export const OutletProvider = ({ children }) => {
    const [selectedOutlet, setSelectedOutlet] = useState(() => {
        return localStorage.getItem('selectedOutlet') || 'Base Kitchen';
    });

    const [outlets, setOutlets] = useState(['Base Kitchen', 'Cart 1', 'Cart 2', 'Cart 3', 'Cart 4', 'Cart 5']);

    const [isAdmin, setIsAdmin] = useState(() => {
        return localStorage.getItem('admin_login') === 'true';
    });

    useEffect(() => {
        localStorage.setItem('selectedOutlet', selectedOutlet);
    }, [selectedOutlet]);

    useEffect(() => {
        localStorage.setItem('admin_login', isAdmin);
    }, [isAdmin]);

    const addOutlet = (name) => {
        if (!outlets.includes(name)) {
            setOutlets([...outlets, name]);
        }
    };

    const login = (username, password) => {
        if (username === 'admin' && password === 'fukrey123') {
            setIsAdmin(true);
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAdmin(false);
    };

    return (
        <OutletContext.Provider value={{
            selectedOutlet,
            setSelectedOutlet,
            outlets,
            addOutlet,
            isAdmin,
            login,
            logout
        }}>
            {children}
        </OutletContext.Provider>
    );
};

export const useOutlet = () => useContext(OutletContext);
