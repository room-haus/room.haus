import {Color3, Material, Mesh, MeshBuilder, RawTexture, Scene, StandardMaterial, Texture} from 'babylonjs';
import type {EnemyDefinition, EnemyState} from '../contracts';
import {engrave, width, height} from './apparitions';

export function enemySprite(scene: Scene, def: EnemyDefinition) {
  // Reuse both pupil sizes between beats. Discard the old pair on damage.
  let resting = engrave(def, 3, false);
  let dilated: Uint8Array | undefined;
  let data: Uint8Array = resting;
  const texture = RawTexture.CreateRGBATexture(data, width, height, scene, false, false, Texture.NEAREST_SAMPLINGMODE);
  texture.hasAlpha = true;
  texture.wrapU = texture.wrapV = Texture.CLAMP_ADDRESSMODE;
  const material = new StandardMaterial(def.id, scene);
  material.diffuseTexture = texture;
  material.useAlphaFromDiffuseTexture = true;
  material.alphaCutOff = .5;
  material.emissiveColor = Color3.White();
  material.disableLighting = true;
  material.transparencyMode = Material.MATERIAL_ALPHATEST;
  material.backFaceCulling = false;
  const mesh = MeshBuilder.CreatePlane(def.id, {width: def.width, height: def.height}, scene);
  mesh.billboardMode = Mesh.BILLBOARDMODE_Y;
  mesh.metadata = {
    enemyId: def.id,
    opaqueAt(u: number, v: number) {
      const x = Math.min(width - 1, Math.max(0, Math.floor(u * width)));
      const y = Math.min(height - 1, Math.max(0, Math.floor(v * height)));
      return data[(y * width + x) * 4 + 3] === 255;
    },
  };
  mesh.material = material;
  const base = def.height / 2 + (def.kind === 'bone' ? 0.22 : 0.52);
  mesh.position.set(def.x, base, def.z);
  let eyeOpen = false, printedHealth = 3;
  return (state: EnemyState | undefined, time: number, moving: boolean, cadence: number, beatPulse?: number) => {
    mesh.setEnabled(Boolean(state?.visible && !state.defeated));
    if (!state?.visible || state.defeated) return;
    const cel = beatPulse === undefined ? Math.floor(time * 2 + cadence) % 2
      : Math.round(Math.max(0, beatPulse) * 3) / 3;
    const pose = moving ? cel * state.energy : 0;
    const hit = state.reaction;
    const nextEyeOpen = def.kind === 'eye' && (pose > .35 || hit > .1);
    if (nextEyeOpen !== eyeOpen || state.health !== printedHealth) {
      if (printedHealth !== state.health) {
        printedHealth = state.health;
        resting = engrave(def, printedHealth, false);
        dilated = undefined;
      }
      eyeOpen = nextEyeOpen;
      if (eyeOpen && !dilated) dilated = engrave(def, printedHealth, true);
      data = eyeOpen && dilated ? dilated : resting;
      texture.update(data);
    }
    mesh.scaling.x = 1 + pose * (def.kind === 'moth' ? -.32 : .10) + (moving ? hit * .12 : 0);
    mesh.scaling.y = 1 - (moving ? hit * .10 : 0);
    mesh.position.y = base + pose * .15;
    material.emissiveColor.set(1, 1 - hit * .28, 1 - hit * .58);
  };
}
