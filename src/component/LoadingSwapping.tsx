type LoadingSwappingProps = {
  visibility: string;
  src: string;
};

const LoadingSwapping = ({ visibility, src }: LoadingSwappingProps) => {
  return (
    <div style={{ display: visibility }} className="fixed  h-screen w-[100vw]">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="object-cover w-full h-full"
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default LoadingSwapping;