import Image from "next/image";
import ContactInfo from "../components/ContactInfo";
import { MdPhone, MdEmail, MdLocationOn } from "react-icons/md";
import useResumeStore from "../../../store/useResumeStore";

const Header = ({ icons }) => {
  const { resumeData, focusFormSection, brandColor } = useResumeStore();
  const goPersonalInfo = () =>
    focusFormSection("form-section-personal-information");

  return (
    <div className="f-col items-center mb-1">
      {resumeData.profilePicture.length > 0 && (
        <div
          className="w-24 h-24 rounded-full overflow-hidden border-2 cursor-pointer transition-opacity hover:opacity-75"
          style={{ borderColor: brandColor }}
          onClick={goPersonalInfo}
        >
          <Image
            src={resumeData.profilePicture}
            alt="profile"
            width={100}
            height={100}
            className="object-cover h-full w-full"
          />
        </div>
      )}

      <h1
        className="name cursor-pointer transition-opacity hover:opacity-75"
        onClick={goPersonalInfo}
      >
        {resumeData.name}
      </h1>
      <p
        className="profession cursor-pointer transition-opacity hover:opacity-75"
        onClick={goPersonalInfo}
      >
        {resumeData.position}
      </p>

      <div
        className="cursor-pointer transition-opacity hover:opacity-75"
        onClick={goPersonalInfo}
      >
        <ContactInfo
          mainclass="flex flex-row gap-1 mb-1 contact"
          linkclass="inline-flex items-center gap-1"
          teldata={resumeData.contactInformation}
          emaildata={resumeData.email}
          addressdata={resumeData.address}
          telicon={<MdPhone />}
          emailicon={<MdEmail />}
          addressicon={<MdLocationOn />}
        />
      </div>

      <div className="flex items-center justify-center gap-1">
        {resumeData.socialMedia.map((socialMedia, index) => {
          return (
            <a
              href={`https://${socialMedia.link}`}
              aria-label={socialMedia.socialMedia}
              key={index}
              title={socialMedia.socialMedia}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 social-media align-center justify-center cursor-pointer transition-opacity hover:opacity-75"
              onClick={() => focusFormSection("form-section-social-media")}
            >
              {icons.map((icon, index) => {
                if (icon.name === socialMedia.socialMedia.toLowerCase()) {
                  return (
                    <span className="filter grayscale contrast-[3]" key={index}>
                      {icon.icon}
                    </span>
                  );
                }
              })}
              {socialMedia.link.split("/").at(-1)}
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default Header;
