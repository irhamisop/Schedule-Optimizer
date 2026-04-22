import math
import os

def create_cup(out_folder):
    os.makedirs(out_folder, exist_ok=True)
    
    def generate_obj(filename, state_t):
        # state_t: 0.0 is flat, 1.0 is fully expanded
        sides = 6
        tiers = 5
        
        # Edge length constraint to make it physically realistic geometry
        # Using a rigid-foldable Yoshimura geometric derivation
        # D^2 = R0^2 (2 - sqrt(3)) + H0^2
        R0 = 10.0
        H0 = 6.0
        D2 = R0**2 * (2 - math.sqrt(3)) + H0**2
        
        # H is proportional to state_t (height of the cup expands)
        # Bounded at 0.04 to avoid Z-fighting completely overlapping faces
        H = H0 * max(0.04, state_t)
        
        # Calculate R to preserve the edge length of the triangular folds
        try:
            R_calc = math.sqrt(max(0.1, (D2 - H**2) / (2 - math.sqrt(3))))
        except ValueError:
            R_calc = R0
            
        # Lateral flattening factor (to make it a rectangular card when collapsed)
        # As state goes to 0, it flattens along the Y axis
        card_t = 1.0 - state_t
        y_scale = max(0.02, 1.0 - card_t)
        x_scale = 1.0 + (card_t * 0.5)
        
        vertices = []
        faces = []
        
        # Generate vertices
        for i in range(tiers + 1):
            offset_angle = (math.pi / sides) if i % 2 != 0 else 0.0
            z = i * H
            
            for j in range(sides):
                angle = j * (math.pi * 2 / sides) + offset_angle
                bx = R_calc * math.cos(angle)
                by = R_calc * math.sin(angle)
                
                # Apply flattening profile
                x = bx * x_scale
                y = by * y_scale
                
                vertices.append((x, y, z))
                
        # Center point for the base
        vertices.append((0, 0, 0))
        center_idx = len(vertices)
        
        # Generate side faces (Miura-ori / Yoshimura triangles)
        for i in range(tiers):
            for j in range(sides):
                j_curr = j
                j_next = (j + 1) % sides
                
                idx_v_curr = i * sides + j_curr + 1
                idx_v_next = i * sides + j_next + 1
                idx_v_up_curr = (i + 1) * sides + j_curr + 1
                idx_v_up_next = (i + 1) * sides + j_next + 1
                
                if i % 2 == 0:
                    faces.append((idx_v_curr, idx_v_next, idx_v_up_curr))
                    faces.append((idx_v_next, idx_v_up_next, idx_v_up_curr))
                else:
                    faces.append((idx_v_curr, idx_v_next, idx_v_up_next))
                    faces.append((idx_v_curr, idx_v_up_next, idx_v_up_curr))
                    
        # Generate base faces (sealing the bottom)
        for j in range(sides):
            j_curr = j + 1
            j_next = (j + 1) % sides + 1
            faces.append((j_next, j_curr, center_idx))
            
        with open(os.path.join(out_folder, filename), "w") as f:
            f.write("# Origami Cup Prototype - State " + str(state_t) + "\n")
            f.write("o OrigamiCup\n")
            for v in vertices:
                f.write(f"v {v[0]:.4f} {v[1]:.4f} {v[2]:.4f}\n")
            for face in faces:
                f.write(f"f {face[0]} {face[1]} {face[2]}\n")

    # Generate the 4 required states
    generate_obj("1_Flat_Card.obj", 0.05)
    generate_obj("2_Initial_Pull.obj", 0.35)
    generate_obj("3_Mid_Expansion.obj", 0.70)
    generate_obj("4_Fully_Expanded.obj", 1.0)

if __name__ == "__main__":
    out_dir = "Origami_Cup_CAD"
    create_cup(out_dir)
    print(f"✅ Generated 4 OBJ models in the '{out_dir}' directory.")
