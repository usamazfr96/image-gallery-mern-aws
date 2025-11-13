import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Gallery() {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchImages();
    }, []);

    const fetchImages = async () => {
        setLoading(true);
        const res = await axios.get("/api/images");
        setImages(res.data);
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this image?")) return;

        try {
            const res = await axios.delete(`http://localhost:5000/api/images/${id}`);
            alert(res.data.message || "Deleted successfully ✅"); // ✅ show success
            setImages((prev) => prev.filter((img) => img._id !== id));
        } catch (err) {
            console.error("Delete failed:", err);
            alert("❌ Failed to delete image");
        }
    };


    if (loading) return <p className="status">Loading...</p>;
    if (!images.length)
        return <p className="status" style={{ textAlign: "center" }}>
            No images uploaded yet.
        </p>;

    return (
        <div className="grid">
            {images.map((img) => (
                <div key={img._id} className="card-image">
                    <img className="image" src={img.signedUrl} alt={img.filename} />
                    <div className="caption">{img.filename}</div>
                    <button
                        onClick={() => handleDelete(img._id)}
                        className="btn"
                        style={{
                            width: "90%",
                            margin: "0 auto 10px",
                            display: "block",
                            background: "#dc2626",
                        }}
                    >
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}
