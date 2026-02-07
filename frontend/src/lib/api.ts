const API_URL = "http://localhost:5000/api/auth";

export const api = {
    signup: async (userData: any) => {
        const response = await fetch(`${API_URL}/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || "Signup failed");
        }
        return data;
    },

    login: async (credentials: any) => {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || "Login failed");
        }
        return data;
    },

    lookupBusiness: async (registrationNo: string) => {
        const response = await fetch(`${API_URL}/lookup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registrationNo }),
        });

        const data = await response.json();
        if (!response.ok) {
            // Return null if business not found, or throw if other error
            if (response.status === 404) return null;
            throw new Error(data.msg || "Lookup failed");
        }
        return data.businessName;
    }
};
