import LogoImage from "../assets/logo/remix-logo.svg";

function Logo() {
  return (
    <div className="flex items-center justify-center">
      <img src={LogoImage} alt="talabat" className="w-[35vw]" />
    </div>
  );
}

export default Logo;