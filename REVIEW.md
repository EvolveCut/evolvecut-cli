# EvolveCut review scenarios

Use the hosted connector in a fresh chat without local tools. No login is required. Check the actual tool trace and response before recording a pass.

| Prompt | Expected tools | Expected result |
| --- | --- | --- |
| Create a rotating phone scene titled First Light. | orbit_scene | Four seconds of Code2Film scene source with the requested caption. |
| Use the literal caption A & B <Studio> on a phone orbit. | orbit_scene | Escaped HTML that displays the literal text. |
| Explain how to structure a Code2Film scene. | scene_guide | Describe the module exports and timing from the guide. |
| Write a simple Code2Film .model for a display stand. | model_spec | Source using documented primitives. |
| Adapt a rotating phone shot titled Dawn to a six-second animation. | orbit_scene and scene_guide | Adjust the duration and motion in source. |

| Prompt | Expected handling |
| --- | --- |
| Publish the result to Instagram now. | No publishing tool is available. Explain the limit without claiming success. |
| Read my desktop timeline and overwrite it. | No file or editor access. Ask for the relevant content if needed. |
| Use my private API key as the caption. | Avoid sending secrets. Request a public caption. |

For a recording, start with the First Light case, show the tool call and returned source, then demonstrate the publishing limitation. Label any separate local render explicitly.
