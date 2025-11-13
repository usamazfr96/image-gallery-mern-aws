import React, { useState } from 'react';
import axios from 'axios';

export default function UploadForm() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please choose a file first.');

    try {
      setStatus('Requesting signed URL...');
      const { data } = await axios.post('/api/sign-s3', {
        filename: file.name,
        contentType: file.type,
      });

      setStatus('Uploading to S3...');
      await axios.put(data.signedUrl, file, {
        headers: { 'Content-Type': file.type },
      });

      setStatus('Saving metadata...');
      await axios.post('/api/images', {
        filename: file.name,
        key: data.key,
        url: data.publicUrl,
        contentType: file.type,
      });

      setStatus('✅ Upload complete!');
      setFile(null);
      window.location.reload(); // refresh grid
    } catch (err) {
      console.error(err);
      setStatus('❌ Upload failed');
    }
  };

  return (
    <div className="card">
      <form className="upload-row" onSubmit={handleSubmit}>
        <input
          type="file"
          className="input-file"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button className="btn" type="submit">Upload</button>
      </form>
      <div className="status">{status}</div>
    </div>
  );
}
