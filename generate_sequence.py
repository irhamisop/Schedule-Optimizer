import math
import os
import sys

try:
    import ezdxf
except ImportError:
    print("Error: ezdxf is not installed. Please try again or run 'pip install ezdxf'.")
    sys.exit(1)

def create_sequence(out_folder):
    os.makedirs(out_folder, exist_ok=True)
    filepath = os.path.join(out_folder, "Tapered_Sequence.dxf")
    
    doc = ezdxf.new('R2010')
    msp = doc.modelspace()
    
    sides = 6
    tiers = 3
    
    R0 = 10.0
    H0 = 8.0
    D2 = R0**2 * (2 - math.sqrt(3)) + H0**2
    taper_factor = 0.4
    
    states = [0.05, 0.33, 0.66, 1.0]
    x_gap = 40.0
    
    # Iterate through each state and place them side-by-side (offsetting by x_gap)
    for idx, state_t in enumerate(states):
        x_offset = idx * x_gap
        
        # Determine current height (bounding at 0.05 to avoid total flat z-fighting)
        H = H0 * max(0.05, state_t)
        try:
            # R expands as it collapses (perfect axial symmetric folding logic)
            R_calc = math.sqrt(max(0.1, (D2 - H**2) / (2 - math.sqrt(3))))
        except ValueError:
            R_calc = R0
            
        vertices = []
        for i in range(tiers + 1):
            offset_angle = (math.pi / sides) if i % 2 != 0 else 0.0
            z = i * H
            
            taper_ratio = (i / tiers) - 0.5
            R_tier = R_calc * (1.0 + (taper_ratio * taper_factor * 2.0))
            
            for j in range(sides):
                angle = j * (math.pi * 2 / sides) + offset_angle
                x = (R_tier * math.cos(angle)) + x_offset
                y = R_tier * math.sin(angle)
                
                vertices.append((x, y, z))
                
        # Center base point
        vertices.append((x_offset, 0, 0))
        center_idx = len(vertices) - 1
        
        def get_v(idx_1_based):
            return vertices[idx_1_based - 1]
            
        def add_triangle(v1, v2, v3):
            msp.add_3dface([get_v(v1), get_v(v2), get_v(v3), get_v(v3)])

        # Draw cup structural faces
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
                    
        # Seal Base
        for j in range(sides):
            j_curr = j + 1
            j_next = (j + 1) % sides + 1
            add_triangle(j_next, j_curr, center_idx + 1)
            
    doc.saveas(filepath)
    print(f"Generated {filepath}")
    
    # Generate SVG illustration for Antigravity viewer
    svg_path = os.path.join(out_folder, "tapered_cup_overview.svg")
    _generate_svg(svg_path, states, x_gap, sides, tiers, R0, H0, D2, taper_factor)

def _generate_svg(svg_path, states, x_gap, sides, tiers, R0, H0, D2, taper_factor):
    """Produces a quick SVG wireframe projection to be embedded."""
    scale_svg = 3.5
    y_offset = 120
    lines = []
    
    for idx, state_t in enumerate(states):
        x_base = 100 + idx * 220
        H = H0 * max(0.05, state_t)
        try:
            R_calc = math.sqrt(max(0.1, (D2 - H**2) / (2 - math.sqrt(3))))
        except ValueError:
            R_calc = R0
            
        vertices = []
        # Calculate vertices just to project down to 2D
        for i in range(tiers + 1):
            offset_angle = (math.pi / sides) if i % 2 != 0 else 0.0
            z = i * H
            taper_ratio = (i / tiers) - 0.5
            R_tier = R_calc * (1.0 + (taper_ratio * taper_factor * 2.0))
            
            for j in range(sides):
                angle = j * (math.pi * 2 / sides) + offset_angle
                x = R_tier * math.cos(angle)
                y = R_tier * math.sin(angle)
                
                # Isometric-ish projection
                iso_x = x_base + (x * 1.0 + y * (-0.5)) * scale_svg
                iso_y = y_offset - (z * 1.0 + y * 0.5) * scale_svg
                vertices.append((iso_x, iso_y))
                
        # Horizontal rings
        for i in range(tiers + 1):
            for j in range(sides):
                j_curr = i * sides + j
                j_next = i * sides + (j + 1) % sides
                v1 = vertices[j_curr]; v2 = vertices[j_next]
                lines.append(f'<line x1="{v1[0]:.1f}" y1="{v1[1]:.1f}" x2="{v2[0]:.1f}" y2="{v2[1]:.1f}" stroke="#a4b0be" stroke-width="1.5" />')
                
        # Angled triangle diagonals (Miura-ori folds)
        for i in range(tiers):
            for j in range(sides):
                idx_v_curr = i * sides + j
                idx_v_next = i * sides + ((j + 1) % sides)
                idx_v_up_curr = (i + 1) * sides + j
                idx_v_up_next = (i + 1) * sides + ((j + 1) % sides)
                
                if i % 2 == 0:
                    vA = vertices[idx_v_curr]; vB = vertices[idx_v_up_curr]
                    lines.append(f'<line x1="{vA[0]:.1f}" y1="{vA[1]:.1f}" x2="{vB[0]:.1f}" y2="{vB[1]:.1f}" stroke="#ff9f43" stroke-width="1" />')
                    vA = vertices[idx_v_next]; vB = vertices[idx_v_up_curr]
                    lines.append(f'<line x1="{vA[0]:.1f}" y1="{vA[1]:.1f}" x2="{vB[0]:.1f}" y2="{vB[1]:.1f}" stroke="#ff9f43" stroke-width="1" />')
                else:
                    vA = vertices[idx_v_curr]; vB = vertices[idx_v_up_next]
                    lines.append(f'<line x1="{vA[0]:.1f}" y1="{vA[1]:.1f}" x2="{vB[0]:.1f}" y2="{vB[1]:.1f}" stroke="#ff9f43" stroke-width="1" />')
                    vA = vertices[idx_v_up_next]; vB = vertices[idx_v_up_curr]
                    lines.append(f'<line x1="{vA[0]:.1f}" y1="{vA[1]:.1f}" x2="{vB[0]:.1f}" y2="{vB[1]:.1f}" stroke="#ff9f43" stroke-width="1" />')

    with open(svg_path, "w") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 200">\n')
        f.write('<rect width="100%" height="100%" fill="#1e272e" rx="10"/>\n')
        for line in lines:
            f.write(line + '\n')
        f.write('<text x="100" y="180" fill="#ced6e0" font-family="sans-serif" font-weight="bold" text-anchor="middle">Collapsed (Polygon)</text>\n')
        f.write('<text x="320" y="180" fill="#ced6e0" font-family="sans-serif" font-weight="bold" text-anchor="middle">Opening</text>\n')
        f.write('<text x="540" y="180" fill="#ced6e0" font-family="sans-serif" font-weight="bold" text-anchor="middle">Mid Expansion</text>\n')
        f.write('<text x="760" y="180" fill="#ced6e0" font-family="sans-serif" font-weight="bold" text-anchor="middle">Fully Expanded</text>\n')
        f.write('</svg>')
    print(f"Generated {svg_path}")

if __name__ == "__main__":
    create_sequence("Origami_Cup_CAD")
