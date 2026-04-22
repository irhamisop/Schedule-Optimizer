import math
import os
import sys

try:
    import ezdxf
except ImportError:
    print("Error: ezdxf is not installed. Please try again or run 'pip install ezdxf'.")
    sys.exit(1)

def create_cup_dxf(out_folder):
    os.makedirs(out_folder, exist_ok=True)
    
    def generate_dxf(filename, state_t):
        doc = ezdxf.new('R2010')  # Modern standard format, widely compatible
        msp = doc.modelspace()
        
        sides = 6
        tiers = 3  # Changed to 3 tiers to match your reference image
        
        R0 = 10.0
        H0 = 8.0   # Slightly taller tiers to proportion well with 3 layers
        D2 = R0**2 * (2 - math.sqrt(3)) + H0**2
        
        # Bounded to avoid fully overlapping faces when flat
        H = H0 * max(0.05, state_t)
        
        try:
            R_calc = math.sqrt(max(0.1, (D2 - H**2) / (2 - math.sqrt(3))))
        except ValueError:
            R_calc = R0
            
        card_t = 1.0 - state_t
        y_scale = max(0.02, 1.0 - card_t)
        x_scale = 1.0 + (card_t * 0.5)
        
        # Taper logic:
        # Taper factor controls how much smaller the bottom is and how much wider the top is.
        # Bottom radius will be 60% of average, top will be 140% of average.
        taper_factor = 0.4
        
        vertices = []
        
        # Generate vertices
        for i in range(tiers + 1):
            offset_angle = (math.pi / sides) if i % 2 != 0 else 0.0
            z = i * H
            
            # Apply taper based on current tier height
            taper_ratio = (i / tiers) - 0.5
            R_tier = R_calc * (1.0 + (taper_ratio * taper_factor * 2.0))
            
            for j in range(sides):
                angle = j * (math.pi * 2 / sides) + offset_angle
                bx = R_tier * math.cos(angle)
                by = R_tier * math.sin(angle)
                
                x = bx * x_scale
                y = by * y_scale
                
                vertices.append((x, y, z))
                
        # Center point for the base (will be at the smallest radius)
        vertices.append((0, 0, 0))
        center_idx = len(vertices) - 1
        
        def get_v(idx_1_based):
            return vertices[idx_1_based - 1]
            
        def add_triangle(v1, v2, v3):
            msp.add_3dface([get_v(v1), get_v(v2), get_v(v3), get_v(v3)])

        # Side faces
        for i in range(tiers):
            for j in range(sides):
                j_curr = j
                j_next = (j + 1) % sides
                
                idx_v_curr = i * sides + j_curr + 1
                idx_v_next = i * sides + j_next + 1
                idx_v_up_curr = (i + 1) * sides + j_curr + 1
                idx_v_up_next = (i + 1) * sides + j_next + 1
                
                if i % 2 == 0:
                    add_triangle(idx_v_curr, idx_v_next, idx_v_up_curr)
                    add_triangle(idx_v_next, idx_v_up_next, idx_v_up_curr)
                else:
                    add_triangle(idx_v_curr, idx_v_next, idx_v_up_next)
                    add_triangle(idx_v_curr, idx_v_up_next, idx_v_up_curr)
                    
        # Base faces
        for j in range(sides):
            j_curr = j + 1
            j_next = (j + 1) % sides + 1
            add_triangle(j_next, j_curr, center_idx + 1)
            
        filepath = os.path.join(out_folder, filename)
        doc.saveas(filepath)
        print(f"Generated {filepath}")

    generate_dxf("Tapered_1_Flat_Card.dxf", 0.05)
    generate_dxf("Tapered_2_Initial_Pull.dxf", 0.35)
    generate_dxf("Tapered_3_Mid_Expansion.dxf", 0.70)
    generate_dxf("Tapered_4_Fully_Expanded.dxf", 1.0)

if __name__ == "__main__":
    create_cup_dxf("Origami_Cup_CAD")
