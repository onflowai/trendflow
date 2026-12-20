import styled, { css } from 'styled-components';

const getOverlayColor = (color = '--card-highlight') => {
  if (!color) return 'var(--card-highlight)';

  return String(color).startsWith('--') ? `var(${color})` : color;
};

const Container = styled.article`
  ${({ $overlayColor, $overlayGrain, $overlayGrainSize }) => css`
    --trend-card-overlay-color: ${getOverlayColor($overlayColor)};
    --trend-card-overlay-grain-opacity: ${Math.min(
      1,
      Math.max(0, Number($overlayGrain || 0) / 100)
    )};
    --trend-card-overlay-grain-size: ${Number($overlayGrainSize || 120)}px;
  `}

  position: relative;
  isolation: isolate;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;

    background-image:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23noise)' opacity='0.8'/%3E%3C/svg%3E"),
      linear-gradient(
        var(--trend-card-overlay-color),
        var(--trend-card-overlay-color)
      );

    background-repeat: repeat, no-repeat;
    background-size:
      var(--trend-card-overlay-grain-size)
      var(--trend-card-overlay-grain-size),
      100% 100%;

    background-blend-mode: soft-light, normal;
  }

  > * {
    position: relative;
    z-index: 1;
  }

  &:hover {
    background-color: var(--trend-card-overlay-color);
  }

  &:hover::before {
    opacity: var(--trend-card-overlay-grain-opacity);
  }

  .inference-color-mode &:hover {
    background-color: var(--trend-card-overlay-color);
  }

  .inference-color-mode &:hover::before {
    opacity: var(--trend-card-overlay-grain-opacity);
  }

  .trend-small-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }

  .overlay {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end; // Align children to the bottom
    height: 100%; // Ensure it takes full height
    //overflow: hidden;
  }
  .trend-title {
  margin-top: 0.1rem;
  text-align: left;
  }

.trend-desc {
  margin-top: 2rem; /* Add some spacing if the description is present */
  }
  
  .trend-desc:empty {
  display: none;
  }

  .info {
    position: relative;
    text-align: left;
    width: 100%;

    h4, h6, p {
      position: absolute;
      width: 100%;
      margin: 0;
      color: var(--text-color);
      padding: 2rem 1rem 1rem;
      border-radius: 0.25rem;
    }

    .underlay-heading {
      backdrop-filter: blur(40px);
      width: auto;
      border-radius: 0.25rem;
      margin-left: 0.8rem;
      padding: 2px 4px;
    } 
    .open-source-icon {
      width: 12px;
      height: 12px;
      margin-left: 1px;
      margin-top: 0px;
      vertical-align: top;
      align-self: flex-start;
    }

    article:hover .open-source-icon {
      background: var(--card-highlight, #e6f0ff);
    }

    h4 {
      top: 149px;
      z-index: 0;
    }

    h6 {
      top: 175px;
      z-index: 0;
    }
    
    p {
      color: var(--grey-600);
      top: 160px;
      z-index: 0;
    }
  }
  .info-mini{
    position: relative;
    text-align: left;
    width: 100%;

    h4, h6, p {
      position: absolute;
      width: 100%;
      margin: 0;
      color: var(--text-color);
      padding: 2rem 1rem 1rem;
      border-radius: 0.25rem;
    }

    .underlay-heading {
      backdrop-filter: blur(40px);
      width: auto;
      border-radius: 0.25rem;
      margin-left: 0.8rem;
      padding: 2px 4px;
    }
    
    h4 {
      top: 20px;
      z-index: 0;
    }

    h6 {
      top: 10px;
      z-index: 0;
    }
    
  }

  .bottom-row {
    display: grid; // Use grid layout
    grid-template-columns: auto 1fr auto; // Define the columns
    align-items: center;
    padding: 0.5rem 0.5rem;
    background: var(--small-card-bottom-row);
    border-top: 1.5px solid var(--grey-50);
    gap: 0.2rem; // Add some space between the items
  }

  .user-icon {
    grid-column: 1; // Place the user image in the first column
    display: flex;
    align-items: center;
  }

  .bottom-info {
    grid-column: 2; // Place the trend tech in the second column
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: nowrap; // Prevent wrapping in mobile view
    flex: 1; // Allow bottom-info to take available space
    min-width: 0;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 0.2rem;
    color: var(--grey-400);
    white-space: nowrap;
    font-size: 0.8rem;
  }

  .icon-tech{
    margin-left: 0.2rem;
    align-items: center;
    display: flex;
    gap: 0.4rem;
    flex: 1 1 auto;// allows the title lane to take remaining space
    min-width: 0;//scrollable overflow
  }

  .tech-scroll {
    flex: 1 1 auto;
    min-width: 0;              /* enables overflow within this box */
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;     /* Firefox hide scrollbar */
  }
  .tech-scroll::-webkit-scrollbar { display: none; } 

  .icon-tech img,
  .icon-tech svg {
  flex: 0 0 auto;
  }
  .icon-views{
    align-items: center;
    display: flex;
    gap: 0.2rem;
  }
  .actions {
    grid-column: 3;
    display: flex;
    align-items: center;
    gap: 1.2rem;
    flex: 0 0 auto;

    position: relative;
    z-index: 2;
    justify-self: end;

    /* Same background as bottom-row */
    background: var(--small-card-bottom-row);

    /* Gradient extends toward technology SVGs */
    &::before {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      right: 100%;
      width: 2rem;

      background: linear-gradient(
        to right,
        transparent 0%,
        var(--small-card-bottom-row) 100%
      );

      pointer-events: none;
    }
  }
  .bookmark-btn {
      //position: absolute;
      right: 1rem;
      top: 0.5rem;
      background-color: var(--white);
      border-radius: var(--input-radius-rounded);
      padding: 0.2rem;
  }
  .bookmark-btn svg {
  transform: translateY(2px); // Move the SVG icon 2 pixels down
  }
  .open-source-icon {
      width: 18px;
      height: 18px;
      margin-left: 2px;
      margin-top: 0px;
      vertical-align: top;
      align-self: flex-start;
    }

  @media (max-width: 500px) {
    .info {

      h4{
        top: 100px;//category vertical alignment
      }
      h6{
        top: 120px;//category vertical alignment
      }
      h3 {
        font-size: 1rem;
      }
      p {
        top: 105px;
        font-size: 0.8rem;
      }
      .mono-heading {
      }
    }
    .info-item {
    font-size: 0.5rem;
    }
    
    .bottom-row {
      grid-template-columns: auto 1fr auto; // Ensure grid layout stays in row direction
      gap: 0.2rem; // Reduce gap for better spacing in mobile
    }

    .bottom-info {
      gap: 0.2rem; // Reduce gap for better spacing in mobile
      flex-wrap: nowrap; // Prevent wrapping in mobile view
    }

    .info-item {
      white-space: nowrap; // Prevent text wrapping
    }
    .open-source-icon {
      width: 18px;
      height: 18px;
      margin-left: 2px;
      margin-top: 0px;
      vertical-align: top;
      align-self: flex-start;
    }
  }
`;

export default Container;
