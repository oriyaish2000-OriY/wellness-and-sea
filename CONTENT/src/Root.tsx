import React from "react";
import { Composition } from "remotion";
import { VenuesOwners } from "./compositions/VenuesOwners";
import { Instructors } from "./compositions/Instructors";
import { Practitioners } from "./compositions/Practitioners";
import { HostDemo } from "./compositions/HostDemo";
import { InstructorDemo } from "./compositions/InstructorDemo";
import { PractitionerDemo } from "./compositions/PractitionerDemo";
import { LogoSquare, LogoCover } from "./compositions/LogoAssets";
import { SpaceOwnerV2 } from "./compositions/SpaceOwnerV2";
import { VenueOwnerPro } from "./compositions/VenueOwnerPro";
import { InstructorV2 } from "./compositions/InstructorV2";
import { PractitionerV2 } from "./compositions/PractitionerV2";
import { InstructorPost } from "./compositions/InstructorPost";
import { PractitionerPost } from "./compositions/PractitionerPost";
import { InstructorStory } from "./compositions/InstructorStory";
import { PractitionerStory } from "./compositions/PractitionerStory";
import { VenueOwnerApp } from "./compositions/VenueOwnerApp";
import { InstructorApp } from "./compositions/InstructorApp";
import { PractitionerApp } from "./compositions/PractitionerApp";
import { VenueOwnerMorning } from "./compositions/VenueOwnerMorning";
import { VenueOwnerSteps } from "./compositions/VenueOwnerSteps";
import { VenueOwnerSpace } from "./compositions/VenueOwnerSpace";
import { InstructorMorning } from "./compositions/InstructorMorning";
import { InstructorBooking } from "./compositions/InstructorBooking";
import { InstructorFlowDemo } from "./compositions/InstructorFlowDemo";
import { WellnessBrand } from "./compositions/WellnessBrand";
import { VenueWizardDemo } from "./compositions/VenueWizardDemo";
import { VenueOwnerStory } from "./compositions/VenueOwnerStory";
import { HostListShort } from "./compositions/HostListShort";
import { HostDashShort } from "./compositions/HostDashShort";
import { HostStepsShort } from "./compositions/HostStepsShort";
import { InstructorFindShort, InstructorBookShort, InstructorMorningShort, InstructorEarlyShort, InstructorSpaceShort, InstructorGrowShort } from "./compositions/InstructorShorts";
import { PractitionerFindShort, PractitionerFlowShort, PractitionerClientShort, PractitionerMorningShort, PractitionerJoinShort } from "./compositions/PractitionerShorts";
import { HostWinShort, HostSimpleShort, HostTypesShort, HostPassiveShort, HostNetworkShort } from "./compositions/HostExtraShorts";
import { BrandMissionShort, BrandIsraelShort, BrandCommunityShort, BrandRevealShort } from "./compositions/BrandShorts";
import { InstructorDashShort2, InstructorSearchShort, InstructorVenueShort, InstructorBookFlowShort, InstructorFlowFullShort } from "./compositions/InstructorFlowShorts";

// 30fps × 30s = 900 frames per video
// 1080×1920 = 9:16 (Reels, Stories, TikTok)
const FPS = 30;
const DURATION = 900; // 30 seconds
const W = 1080;
const H = 1920;

export const RemotionRoot: React.FC = () => (
  <>
    {/* ── MARKETING VIDEOS (original 3) ── */}
    <Composition
      id="VenuesOwners"
      component={VenuesOwners}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="Instructors"
      component={Instructors}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="Practitioners"
      component={Practitioners}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />

    {/* ── UX DEMO VIDEOS (new) ── */}
    <Composition
      id="HostDemo"
      component={HostDemo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="InstructorDemo"
      component={InstructorDemo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="PractitionerDemo"
      component={PractitionerDemo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />

    {/* ── V2 LANDSCAPE MARKETING VIDEOS (1920×1080) ── */}
    <Composition
      id="SpaceOwnerV2"
      component={SpaceOwnerV2}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{}}
    />

    <Composition
      id="InstructorV2"
      component={InstructorV2}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
    <Composition
      id="PractitionerV2"
      component={PractitionerV2}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{}}
    />

    {/* ── VENUE OWNER PRO (new, with real recording) ── */}
    <Composition
      id="VenueOwnerPro"
      component={VenueOwnerPro}
      durationInFrames={900}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{}}
    />

    {/* ── SOCIAL POST STILLS (1080×1080) ── */}
    <Composition
      id="InstructorPost"
      component={InstructorPost}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1080}
      defaultProps={{ variant: 1 }}
    />
    <Composition
      id="PractitionerPost"
      component={PractitionerPost}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1080}
      defaultProps={{ variant: 1 }}
    />
    <Composition
      id="InstructorStory"
      component={InstructorStory}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ variant: 1 }}
    />
    <Composition
      id="PractitionerStory"
      component={PractitionerStory}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ variant: 1 }}
    />
    <Composition
      id="VenueOwnerStory"
      component={VenueOwnerStory}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ variant: 1 }}
    />

    {/* ── APP-INTEGRATED VIDEOS (with real recording + music) ── */}
    <Composition
      id="VenueOwnerApp"
      component={VenueOwnerApp}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="InstructorApp"
      component={InstructorApp}
      durationInFrames={900}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="PractitionerApp"
      component={PractitionerApp}
      durationInFrames={900}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />

    {/* ── NEW UNIQUE COMPOSITIONS (Dec 2026) ── */}
    <Composition
      id="VenueOwnerMorning"
      component={VenueOwnerMorning}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="VenueOwnerSteps"
      component={VenueOwnerSteps}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="VenueOwnerSpace"
      component={VenueOwnerSpace}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="InstructorMorning"
      component={InstructorMorning}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="InstructorBooking"
      component={InstructorBooking}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="InstructorFlowDemo"
      component={InstructorFlowDemo}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="WellnessBrand"
      component={WellnessBrand}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="VenueWizardDemo"
      component={VenueWizardDemo}
      durationInFrames={750}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />

    {/* ── HOST SHORTS (15s, 1080×1920) ── */}
    <Composition
      id="HostListShort"
      component={HostListShort}
      durationInFrames={450}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="HostDashShort"
      component={HostDashShort}
      durationInFrames={450}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />
    <Composition
      id="HostStepsShort"
      component={HostStepsShort}
      durationInFrames={450}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{}}
    />

    {/* ── INSTRUCTOR SHORTS (20 × 15s) ── */}
    {[
      { id: "InstructorFindShort",        component: InstructorFindShort },
      { id: "InstructorBookShort",        component: InstructorBookShort },
      { id: "InstructorMorningShort",     component: InstructorMorningShort },
      { id: "InstructorEarlyShort",       component: InstructorEarlyShort },
      { id: "InstructorSpaceShort",       component: InstructorSpaceShort },
      { id: "InstructorGrowShort",        component: InstructorGrowShort },
      { id: "PractitionerFindShort",      component: PractitionerFindShort },
      { id: "PractitionerFlowShort",      component: PractitionerFlowShort },
      { id: "PractitionerClientShort",    component: PractitionerClientShort },
      { id: "PractitionerMorningShort",   component: PractitionerMorningShort },
      { id: "PractitionerJoinShort",      component: PractitionerJoinShort },
      { id: "HostWinShort",               component: HostWinShort },
      { id: "HostSimpleShort",            component: HostSimpleShort },
      { id: "HostTypesShort",             component: HostTypesShort },
      { id: "HostPassiveShort",           component: HostPassiveShort },
      { id: "HostNetworkShort",           component: HostNetworkShort },
      { id: "BrandMissionShort",          component: BrandMissionShort },
      { id: "BrandIsraelShort",           component: BrandIsraelShort },
      { id: "BrandCommunityShort",        component: BrandCommunityShort },
      { id: "BrandRevealShort",           component: BrandRevealShort },
      { id: "InstructorDashShort2",       component: InstructorDashShort2 },
      { id: "InstructorSearchShort",      component: InstructorSearchShort },
      { id: "InstructorVenueShort",       component: InstructorVenueShort },
      { id: "InstructorBookFlowShort",    component: InstructorBookFlowShort },
      { id: "InstructorFlowFullShort",    component: InstructorFlowFullShort },
    ].map(({ id, component }) => (
      <Composition key={id} id={id} component={component}
        durationInFrames={450} fps={FPS} width={W} height={H} defaultProps={{}} />
    ))}

    {/* ── LOGO ASSETS ── */}
    <Composition
      id="LogoSquare"
      component={LogoSquare}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1080}
      defaultProps={{}}
    />
    <Composition
      id="LogoCover"
      component={LogoCover}
      durationInFrames={1}
      fps={FPS}
      width={1920}
      height={630}
      defaultProps={{}}
    />
  </>
);
