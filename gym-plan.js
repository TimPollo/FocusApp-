/* Shared workout catalog, stable indices used by FitPlan. */
window.GYM_PLAN = {
  "version": "2026-12-26-v6",
  "name": "Fitnesskeller – Brustfokus",
  "rules": [
    "Maximal 2 Arbeitssätze pro Übung; bei wenig Energie ist 1 Satz ausreichend.",
    "Einseitige Übungen: Angaben pro Seite.",
    "Aufwärmsätze zählen separat.",
    "Mehrgelenksübungen meist 2–3 RIR, Isolationen 1–2 RIR; keine erzwungenen Wiederholungen."
  ],
  "exercises": {
    "db-flat-bench-press": {
      "label": "Kurzhantel-Bankdrücken auf Flachbank",
      "cues": [
        "Füße fest aufstellen und Schulterblätter stabil halten.",
        "Hanteln seitlich zur mittleren Brust absenken; Ellbogen etwa 45–60° zum Rumpf.",
        "Kontrolliert hochdrücken und schmerzfrei absenken."
      ],
      "dbIndex": 20,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "incline-cable-fly": {
      "label": "Kabel-Flys liegend auf Schrägbank",
      "cues": [
        "Bank 20–35° mittig zwischen den tiefen Rollen; Einzelgriffe verwenden.",
        "Ellbogen weich halten, Griffe im Bogen über der oberen Brust zusammenführen.",
        "Freien Seilweg und gute Erreichbarkeit vor Beginn prüfen."
      ],
      "dbIndex": 21,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "lat-pulldown": {
      "label": "Latzug sitzend mit Zugstange",
      "cues": [
        "Sitz und Oberschenkelpolster sicher befestigen. Hohe Rolle, Zugstange.",
        "Ellbogen Richtung Rippen ziehen und leicht zurücklehnen.",
        "Bis zur Montage: einarmiger Latzug im Halbkniestand mit Einzelgriff."
      ],
      "dbIndex": 22,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "chest-supported-cable-row": {
      "label": "Kabelrudern an Schrägbank, brustgestützt mit Ergo-Griff",
      "cues": [
        "Schrägbank vor tiefem Kabelzug, Brust am Polster.",
        "Griff Richtung untere Rippen ziehen, Arme kontrolliert öffnen.",
        "Rumpf ruhig halten und Schwung vermeiden."
      ],
      "dbIndex": 23,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "cuffed-lateral-raise": {
      "label": "Kabel-Seitheben mit Manschette und gebeugtem Arm",
      "unilateral": true,
      "cues": [
        "Rolle tief bis knapp unter Hüfthöhe; Manschette am vorgesehenen Oberarm- oder Handgelenkpunkt.",
        "Ellbogen 60–90° gebeugt, Oberarm etwas vor der Körperseite anheben.",
        "Mit freier Hand abstützen, Last reduzieren und vor starkem Schulterhochziehen stoppen."
      ],
      "dbIndex": 24,
      "rule": {
        "min": 12,
        "max": 20,
        "increaseAt": 21,
        "reduceBelow": 10
      }
    },
    "db-reverse-fly": {
      "label": "Kurzhantel-Reverse-Flys bäuchlings auf Schrägbank",
      "cues": [
        "Bank 30–45°; Brust auf die Lehne legen.",
        "Leichte Kurzhanteln bei leicht gebeugten Ellbogen seitlich im Bogen anheben.",
        "Kopf neutral, Schultern nicht hochziehen, langsam absenken."
      ],
      "dbIndex": 25,
      "rule": {
        "min": 12,
        "max": 20,
        "increaseAt": 21,
        "reduceBelow": 10
      }
    },
    "seated-bayesian-curl": {
      "label": "Sitzender einarmiger Cable Stretch Curl (Einzelgriff)",
      "unilateral": true,
      "cues": [
        "Bank mit Rücken zur tiefen Rolle stellen; Einzelgriff verwenden.",
        "Oberarm leicht hinter dem Rumpf halten, Unterarm zur Schulter curlen.",
        "Langsam in angenehme Dehnung zurück; bei störender Lehne stehend ausführen."
      ],
      "dbIndex": 26,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "cable-rope-hammer-curl": {
      "label": "Hammer Curls stehend am tiefen Kabelseil",
      "cues": [
        "Trizepsseil an tiefer Rolle, neutraler Griff mit Daumen oben.",
        "Ellbogen ruhig am Rumpf halten, beide Unterarme beugen.",
        "Kontrolliert absenken und Schwung vermeiden."
      ],
      "dbIndex": 27,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "seated-overhead-rope-extension": {
      "label": "Sitzendes Überkopf-Trizepsstrecken am Kabelseil",
      "cues": [
        "Bank mit Rücken zum Turm; Seil hinter dem Kopf führen.",
        "Ellbogen ruhig halten und Arme nach vorn oben strecken.",
        "Falls die Bank rutscht, im stabilen Ausfallschritt arbeiten."
      ],
      "dbIndex": 28,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "unilateral-prone-leg-curl": {
      "label": "Einbeiniger Leg Curl liegend am TrainHard-Modul",
      "unilateral": true,
      "warmup": "1 sehr leichter Erwärmungssatz × 15–20 je Seite vor den Arbeitssätzen",
      "cues": [
        "Bauch auf die Bank, Knie an die Drehachse, Rolle knapp oberhalb der Ferse.",
        "Je eine Ferse zum Gesäß ziehen, Becken ruhig halten.",
        "Am Samstag etwa 3 Wiederholungen im Tank lassen für Belt Squat und RDL."
      ],
      "dbIndex": 29,
      "rule": {
        "min": 12,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 10
      }
    },
    "belt-squat": {
      "label": "Pendulum-ähnlicher Belt Squat mit Gewichtsgurt",
      "cues": [
        "Gurt sicher an der Hüfte befestigen, Füße stabil auf freigegebener Standfläche.",
        "Knie in Zehenrichtung beugen, kontrolliert absenken und über den ganzen Fuß hochdrücken.",
        "Aufbau und Bank als Standplattform müssen freigegeben sein. Bis dahin abgestützter Kurzhantel-Split-Squat."
      ],
      "dbIndex": 30,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "unilateral-leg-extension": {
      "label": "Einbeiniger Beinstrecker sitzend am TrainHard-Modul",
      "unilateral": true,
      "cues": [
        "Knie an die Drehachse; Rolle vorne knapp oberhalb des Fußes.",
        "Je ein Bein strecken und kontrolliert zurückführen.",
        "Hüfte am Sitz halten."
      ],
      "dbIndex": 31,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "calf-raise-block": {
      "label": "Wadenheben am festen Block mit Rack-Abstützung",
      "cues": [
        "Rutschfesten Block benutzen, am stabilen Rack abstützen.",
        "Fersen langsam absenken; über Fußballen nach oben drücken.",
        "Gewichtsgurt nur bei ausreichendem freiem Weg für Last und Gurt verwenden."
      ],
      "dbIndex": 32,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "kneeling-cable-crunch": {
      "label": "Kniender Kabelcrunch am hohen Seil",
      "cues": [
        "Auf Matte knien, Seil seitlich am Kopf halten.",
        "Rippen Richtung Becken einrollen und kontrolliert aufrichten.",
        "Hüfte ruhig halten."
      ],
      "dbIndex": 33,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "db-incline-bench-press": {
      "label": "Kurzhantel-Schrägbankdrücken (20–35°)",
      "cues": [
        "Bank 20–35° einstellen, Füße fest aufstellen.",
        "Hanteln seitlich zur oberen Brust absenken.",
        "Schräg nach oben drücken, Ellbogen in angenehmer Position halten."
      ],
      "dbIndex": 34,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "high-to-low-cable-fly": {
      "label": "High-to-low Kabel-Flys stehend (hohe Rollen)",
      "cues": [
        "Rollen etwas über Kopfhöhe, Einzelgriffe, stabiler Ausfallschritt.",
        "Ellbogen leicht gebeugt halten, Oberarme im Bogen nach vorn und unten führen.",
        "Griffe vor dem unteren Brustbein zusammenführen; schmerzfrei öffnen. Optional sitzend an steiler Bank, wenn der Seilweg frei bleibt."
      ],
      "dbIndex": 35,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "cable-spider-curl": {
      "label": "Cable Spider Curls mit Brustauflage auf Schrägbank",
      "cues": [
        "Bank etwa 45°, Brust zur Lehne, tiefe Rolle vor dir.",
        "Gerade Kabelstange oder Einzelgriffe, Oberarme stabil halten.",
        "Unterarme beugen, oben kurz anspannen, kontrolliert strecken."
      ],
      "dbIndex": 36,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "barbell-rdl": {
      "label": "Rumänisches Langhantel-Kreuzheben",
      "cues": [
        "Knie leicht gebeugt, Hüfte weit zurückschieben.",
        "Langhantel dicht an den Beinen bis zur angenehmen Dehnung führen.",
        "Rücken stabil halten; aus der Hüfte aufrichten."
      ],
      "dbIndex": 37,
      "rule": {
        "min": 6,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "straight-arm-pulldown": {
      "label": "Straight-arm Pulldown am hohen Kabelseil",
      "cues": [
        "Hohe Rolle, Seil, Oberkörper leicht nach vorn neigen.",
        "Ellbogen leicht gebeugt lassen und Winkel beibehalten.",
        "Oberarme im Bogen Richtung Oberschenkel und wieder kontrolliert zurückführen."
      ],
      "dbIndex": 38,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 8
      }
    },
    "close-grip-barbell-bench-press": {
      "label": "Enges Langhantel-Bankdrücken auf Flachbank mit Safetys",
      "cues": [
        "Schulterbreiter Griff, Safetys vorab mit leerer Stange testen.",
        "Stange zur unteren Brust senken und hochdrücken.",
        "Kontrollierte Arbeit mit Wiederholungsreserve."
      ],
      "dbIndex": 39,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "seated-db-shoulder-press": {
      "label": "Kurzhantel-Schulterdrücken sitzend auf steiler Bank",
      "cues": [
        "Steile Lehne; Füße fest aufstellen, leichte Hanteln wählen.",
        "In angenehmer Bewegung nach oben drücken.",
        "Deckenfreiheit prüfen; bei schlechter Erholung auslassen."
      ],
      "dbIndex": 40,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    }
  },
  "days": [
    {
      "weekday": 2,
      "name": "Dienstag",
      "title": "Oberkörper",
      "workout": [
        {
          "exercise": "db-flat-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "incline-cable-fly",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "lat-pulldown",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "chest-supported-cable-row",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "cuffed-lateral-raise",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "db-reverse-fly",
          "sets": 1,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "seated-bayesian-curl",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cable-rope-hammer-curl",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "seated-overhead-rope-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T1"
    },
    {
      "weekday": 3,
      "name": "Mittwoch",
      "title": "Beine / Quadrizeps",
      "workout": [
        {
          "exercise": "unilateral-prone-leg-curl",
          "sets": 2,
          "reps": [
            12,
            15
          ]
        },
        {
          "exercise": "belt-squat",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "unilateral-leg-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "calf-raise-block",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "kneeling-cable-crunch",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T2"
    },
    {
      "weekday": 5,
      "name": "Freitag",
      "title": "Brust / hintere Schulter / Bizeps",
      "workout": [
        {
          "exercise": "db-incline-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "high-to-low-cable-fly",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "db-reverse-fly",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "seated-bayesian-curl",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cable-spider-curl",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T3"
    },
    {
      "weekday": 6,
      "name": "Samstag",
      "title": "Beine & Bauch",
      "workout": [
        {
          "exercise": "unilateral-prone-leg-curl",
          "sets": 2,
          "reps": [
            12,
            15
          ]
        },
        {
          "exercise": "belt-squat",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "barbell-rdl",
          "sets": 2,
          "reps": [
            6,
            10
          ]
        },
        {
          "exercise": "unilateral-leg-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "calf-raise-block",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "kneeling-cable-crunch",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T4"
    },
    {
      "weekday": 7,
      "name": "Sonntag",
      "title": "Rücken / Trizeps / Schulter",
      "cardio": "Optional 15–20 Min. Radfahren",
      "workout": [
        {
          "exercise": "lat-pulldown",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "chest-supported-cable-row",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "straight-arm-pulldown",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "high-to-low-cable-fly",
          "sets": 1,
          "reps": [
            12,
            15
          ],
          "optional": true
        },
        {
          "exercise": "close-grip-barbell-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "seated-overhead-rope-extension",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cuffed-lateral-raise",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "seated-db-shoulder-press",
          "sets": 1,
          "reps": [
            8,
            12
          ],
          "optional": true
        }
      ],
      "code": "T5"
    }
  ]
};
