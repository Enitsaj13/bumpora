import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";

export const carnegieSource = "https://3d.nih.gov/entries/3DPX-016950";
export const carnegieLicense = "https://creativecommons.org/licenses/by/4.0/";

export function CarnegieModel() {
  const { scene } = useGLTF("/media/anatomy/carnegie-stage-23.glb");
  const { origin, scale } = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    return {
      origin: bounds.getCenter(new Vector3()).negate(),
      scale: 2.14 / bounds.getSize(new Vector3()).z,
    };
  }, [scene]);

  return (
    <group rotation={[Math.PI / 2, 0, 0]} scale={scale}>
      <group position={origin}>
        <primitive object={scene} />
      </group>
    </group>
  );
}
