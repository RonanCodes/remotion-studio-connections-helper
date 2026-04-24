import { Composition, Folder } from "remotion";
import { Promo } from "./Promo";
import { PromoV2 } from "./PromoV2";
import { PromoV3 } from "./PromoV3";
import { PromoV4 } from "./PromoV4";
import { PromoV5 } from "./PromoV5";
import { PromoV5Portrait } from "./PromoV5Portrait";
import { PromoV6Portrait } from "./PromoV6Portrait";
import { PromoV7Portrait } from "./PromoV7Portrait";
import { PromoStill } from "./PromoStill";

export const Register: React.FC = () => {
  return (
    <Folder name="connections-helper">
      <Composition
        id="ConnectionsPromo"
        component={Promo}
        durationInFrames={870}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ConnectionsPromoV2"
        component={PromoV2}
        durationInFrames={870}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ConnectionsPromoV3"
        component={PromoV3}
        durationInFrames={1125}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ConnectionsPromoV4"
        component={PromoV4}
        durationInFrames={1125}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ConnectionsPromoV5"
        component={PromoV5}
        durationInFrames={1125}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ConnectionsPromoV5Portrait"
        component={PromoV5Portrait}
        durationInFrames={1125}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConnectionsPromoV6Portrait"
        component={PromoV6Portrait}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConnectionsPromoV7Portrait"
        component={PromoV7Portrait}
        durationInFrames={685}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConnectionsHelperPoster"
        component={PromoStill}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConnectionsHelperPoster4x5"
        component={PromoStill}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1350}
      />
      <Composition
        id="ConnectionsPromoV7FourFive"
        component={PromoV7Portrait}
        durationInFrames={685}
        fps={30}
        width={1080}
        height={1350}
      />
    </Folder>
  );
};
