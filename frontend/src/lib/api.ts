const API_URL = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000") + "/api/auth";
const CHATBOT_URL = import.meta.env.VITE_CHATBOT_URL || "http://127.0.0.1:8000";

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
    },

    uploadInvoice: async (file: File, type: "Sales" | "Purchase") => {
        const formData = new FormData();
        formData.append("invoice", file);
        formData.append("type", type);

        // Note: API_URL currently points to /api/auth, but invoices are at /api/invoices
        const baseUrl = API_URL.replace("/auth", "/invoices");
        const uploadUrl = `${baseUrl}/upload`;
        console.log("Uploading to:", uploadUrl); // DEBUG LOG

        try {
            const response = await fetch(uploadUrl, {
                method: "POST",
                // Content-Type header is auto-set by browser for FormData
                body: formData,
            });

            const data = await response.json();
            if (!response.ok) {
                console.error("Upload Server Error response:", data); // DEBUG LOG
                const errorMsg = data.msg + (data.error ? `: ${JSON.stringify(data.error)}` : "");
                throw new Error(errorMsg || "Upload failed");
            }
            return data;
        } catch (error) {
            console.error("Upload Network/Processing Error:", error); // DEBUG LOG
            throw error;
        }
    },

    getInvoices: async () => {
        // Note: API_URL currently points to /api/auth, but invoices are at /api/invoices
        const baseUrl = API_URL.replace("/auth", "/invoices");

        const response = await fetch(`${baseUrl}/`, {
            method: "GET",
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || "Fetch invoices failed");
        }
        return data;
    },

    sendChatMessage: async (message: string) => {
        const response = await fetch(`${CHATBOT_URL}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || "Chat request failed");
        }
        return data.response; // Return just the response text
    },

    sendAudioMessage: async (audioBlob: Blob) => {
        const formData = new FormData();
        formData.append("file", audioBlob, "recording.webm");

        const response = await fetch(`${CHATBOT_URL}/chat-audio`, {
            method: "POST",
            body: formData,
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || "Audio chat request failed");
        }
        return data.response;
    }
};
