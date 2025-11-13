import React from 'react';
import UploadForm from './components/UploadForm';
import Gallery from './components/Gallery';

export default function App() {
  return (
    <div className="container">
      <h1 className="title">MERN + AWS S3 Image Gallery</h1>
      <UploadForm />
      <Gallery />
    </div>
  );
}
