let GAS_URL = localStorage.getItem('gas_api_url') || "";

export const setApiUrl = (url) => {
    GAS_URL = url;
    localStorage.setItem('gas_api_url', url);
};

export const api = {
    // Get menu for a specific outlet
    getMenu: async (outlet) => {
        if (!GAS_URL) return { error: "API URL not set" };
        try {
            const url = `${GAS_URL}?action=getMenu${outlet ? `&outlet=${encodeURIComponent(outlet)}` : ''}`;
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error("Fetch Menu Error:", error);
            return { error: error.message };
        }
    },

    // Record a sale (Aligned with GAS 'addSale' action)
    recordSale: async (saleData) => {
        if (!GAS_URL) return { error: "API URL not set" };
        try {
            const response = await fetch(GAS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'addSale', // Matched with GAS backend
                    data: saleData    // Wrapped for body.data in GAS
                })
            });
            // no-cors doesn't allow reading the response body, so we return success: true
            return { success: true };
        } catch (error) {
            console.error("Record Sale Error:", error);
            return { error: error.message };
        }
    },

    // Add new menu item (WITHOUT IMAGE)
    addMenu: async (itemData) => {
        if (!GAS_URL) return { error: "API URL not set" };
        try {
            // Remove image from data if it exists
            const { image, ...cleanData } = itemData;

            const response = await fetch(GAS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'addMenu',
                    data: cleanData
                })
            });
            return { success: true };
        } catch (error) {
            return { error: error.message };
        }
    },

    // Update existing menu item (WITHOUT IMAGE)
    updateMenu: async (itemData) => {
        if (!GAS_URL) return { error: "API URL not set" };
        try {
            const { image, ...cleanData } = itemData;

            const response = await fetch(GAS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'updateMenu',
                    data: cleanData
                })
            });
            return { success: true };
        } catch (error) {
            return { error: error.message };
        }
    },

    // Delete a menu item
    deleteMenu: async (id) => {
        if (!GAS_URL) return { error: "API URL not set" };
        try {
            const response = await fetch(GAS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'deleteMenu',
                    data: { id: id }
                })
            });
            return { success: true };
        } catch (error) {
            return { error: error.message };
        }
    }
};
