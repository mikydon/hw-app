# Design rules

Rules for every new look of the app, each one checkable, with the source it comes from. Collected on Dec 27, 2026.

## Reading
- Contrast of text to what is really behind it: at least 4.5:1, big text (from 24 px, or 18.5 px bold) at least 3:1 ([WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). Icons and edges of controls 3:1 ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). Measure it on a screenshot, not from the colour codes: a picture behind the text changes it.
- Few text sizes on one screen, one clearly the biggest ([NN/g, visual principles](https://www.nngroup.com/articles/principles-visual-design/)). No text under 13 px in a new look.
- Text over a picture needs a calm, darker (or lighter) place under it ([Learn UI Design](https://www.learnui.design/blog/7-rules-for-creating-gorgeous-ui-part-2.html)).
- Light backgrounds read better for most people, small text the most; let people choose ([NN/g, dark mode](https://www.nngroup.com/articles/dark-mode/)).

## Touching
- Targets at least 48 dp on Android ([Android accessibility](https://developer.android.com/design/ui/mobile/guides/foundations/accessibility)); 24 px is the lowest WCAG allows ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
- The main action sits at the bottom, where the thumb is ([Smashing Magazine, thumb zone](https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users)). One main button per screen.
- With four main places or fewer, show them; people use hidden menus less ([NN/g, hidden menus](https://www.nngroup.com/articles/hamburger-menus/)).

## Moving
- 100 ms for an answer to a tap, 200 to 300 ms for a change of the screen, never over 500 ms; leaving is faster than coming in ([NN/g, animation duration](https://www.nngroup.com/articles/animation-duration/)).
- Move only position and opacity, do not animate what people do all the time ([Emil Kowalski](https://emilkowal.ski/ui/great-animations)). Respect "reduce motion".

## Meaning
- Colour comes last and always means something ([Learn UI Design](https://www.learnui.design/blog/7-rules-for-creating-gorgeous-ui-part-1.html)).
- People remember the best moment and the end: the summary after a workout deserves the most care ([Laws of UX, peak-end](https://lawsofux.com/)).
- Never rub in a missed day: showing a broken streak makes people stop ([Silverman and Barasch, 2023](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb)).
- Game elements help people move more, but less after they end ([Mazeas and others, 2022](https://www.jmir.org/2022/1/e26779/)): the workout itself must stay the best part.

## One idea
- A look has one idea and it reaches every screen, also the dull ones (rest, history, calories, menu). If the idea only works on Home, it is decoration.
