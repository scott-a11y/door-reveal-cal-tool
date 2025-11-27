import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MeasurementInput } from "@/components/ui/measurement-input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { AlertTriangle, Calculator as CalcIcon, CheckCircle, Info, ChevronDown } from "lucide-react";

interface CabinetConfig {
  doors: number;
  totalReveal: number;
  reveals?: number; // Number of reveals for uniform mode
}

interface CalculationResult {
  doorWidth: number;
  cabinets: Array<{
    doors: number;
    totalReveal: number;
    width: number;
  }>;
  totalDoorsFromCabinets: number;
  isValid: boolean;
}

export default function Calculator() {
  const [instructionsOpen, setInstructionsOpen] = useState<boolean>(false);
  const [preferredUnit, setPreferredUnit] = useState<"inches" | "cm">("inches");
  const [useFractions, setUseFractions] = useState<boolean>(true);
  const [totalWidth, setTotalWidth] = useState<string>("");
  const [totalWidthInches, setTotalWidthInches] = useState<number>(0);
  const [doorCount, setDoorCount] = useState<string>("");
  const [cabinetCount, setCabinetCount] = useState<string>("");
  const [cabinets, setCabinets] = useState<CabinetConfig[]>([]);
  const [result, setResult] = useState<CalculationResult | null>(null);
  
  // Reveal configuration
  const [revealWidth, setRevealWidth] = useState<string>("");
  const [revealWidthInches, setRevealWidthInches] = useState<number>(0);
  const [uniformReveals, setUniformReveals] = useState<boolean>(true);

  useEffect(() => {
    const count = parseInt(cabinetCount);
    if (!isNaN(count) && count > 0) {
      setCabinets(Array.from({ length: count }, () => ({ 
        doors: 1, 
        totalReveal: 0,
        reveals: 1 
      })));
    } else {
      setCabinets([]);
    }
    setResult(null);
  }, [cabinetCount]);

  const updateCabinetDoors = (index: number, doors: number) => {
    const newCabinets = [...cabinets];
    newCabinets[index] = { ...newCabinets[index], doors };
    setCabinets(newCabinets);
    setResult(null);
  };

  const updateCabinetTotalReveal = (index: number, totalReveal: number) => {
    const newCabinets = [...cabinets];
    newCabinets[index] = { ...newCabinets[index], totalReveal };
    setCabinets(newCabinets);
    setResult(null);
  };

  const updateCabinetReveals = (index: number, reveals: number) => {
    const newCabinets = [...cabinets];
    newCabinets[index] = { ...newCabinets[index], reveals };
    setCabinets(newCabinets);
    setResult(null);
  };

  const handleRevealWidthChange = (displayValue: string, valueInInches: number) => {
    setRevealWidth(displayValue);
    setRevealWidthInches(valueInInches);
    setResult(null);
  };

  const handleTotalWidthChange = (displayValue: string, valueInInches: number) => {
    setTotalWidth(displayValue);
    setTotalWidthInches(valueInInches);
    setResult(null);
  };


  const calculateWidths = () => {
    const doorCountNum = parseInt(doorCount);

    if (totalWidthInches === 0 || isNaN(doorCountNum) || doorCountNum <= 0 || cabinets.length === 0) {
      return;
    }

    // Calculate total reveal width from all cabinets
    const totalRevealWidth = cabinets.reduce((sum, cabinet) => {
      if (uniformReveals && revealWidthInches > 0 && cabinet.reveals) {
        return sum + (revealWidthInches * cabinet.reveals);
      }
      return sum + cabinet.totalReveal;
    }, 0);

    const doorWidth = (totalWidthInches - totalRevealWidth) / doorCountNum;

    const cabinetResults = cabinets.map((cabinet) => {
      const doors = cabinet.doors;
      const totalReveal = uniformReveals && revealWidthInches > 0 && cabinet.reveals
        ? revealWidthInches * cabinet.reveals
        : cabinet.totalReveal;
      const width = (doorWidth * doors) + totalReveal;
      return {
        doors,
        totalReveal,
        width,
      };
    });

    const totalDoorsFromCabinets = cabinetResults.reduce((sum, cab) => sum + cab.doors, 0);
    const isValid = totalDoorsFromCabinets === doorCountNum;

    setResult({
      doorWidth,
      cabinets: cabinetResults,
      totalDoorsFromCabinets,
      isValid,
    });
  };

  const isInputComplete = totalWidth && doorCount && cabinetCount && cabinets.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <CalcIcon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Cabinet Door Width Calculator</h1>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg px-4">
            Professional tool for calculating precise cabinet door dimensions
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="preferredUnit" className="text-sm font-medium text-muted-foreground">
                Unit:
              </Label>
              <Select value={preferredUnit} onValueChange={(value) => setPreferredUnit(value as "inches" | "cm")}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border z-50">
                  <SelectItem value="inches">Inches</SelectItem>
                  <SelectItem value="cm">Centimeters</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="inputFormat" className="text-sm font-medium text-muted-foreground">
                Format:
              </Label>
              <Select value={useFractions ? "fractions" : "decimals"} onValueChange={(value) => setUseFractions(value === "fractions")}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border z-50">
                  <SelectItem value="fractions">Fractions</SelectItem>
                  <SelectItem value="decimals">Decimals</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Instructions Section */}
          <Collapsible open={instructionsOpen} onOpenChange={setInstructionsOpen} className="mt-6">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 mx-auto text-muted-foreground hover:text-foreground">
                <Info className="h-4 w-4" />
                How to Use This Calculator
                <ChevronDown className={`h-4 w-4 transition-transform ${instructionsOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-4">
              <Card className="max-w-2xl mx-auto border-primary/20">
                <CardContent className="p-6 text-left space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Getting Started</h3>
                    <p className="text-sm text-muted-foreground">
                      This calculator helps you determine the exact width each cabinet door should be based on your total cabinet width, number of doors, and reveal spacing.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Step-by-Step Guide</h3>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                      <li>Enter your <strong>Total Overall Width</strong> - the complete width of all your cabinets combined</li>
                      <li>Enter the <strong>Number of Doors</strong> - total doors across all cabinets</li>
                      <li>Enter the <strong>Number of Cabinets</strong> - how many separate cabinet units you have</li>
                      <li>Set your <strong>Reveal Width</strong> - the gap between doors and cabinet edges</li>
                      <li>Configure each cabinet with its number of doors and reveals</li>
                      <li>Click <strong>Calculate Cabinet Widths</strong> to see your results</li>
                    </ol>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Tips</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Use fractions (like 1/4) for traditional woodworking measurements</li>
                      <li>Switch to decimals for precision work with CNC machines</li>
                      <li>The calculator shows results to 4 decimal places for maximum accuracy</li>
                      <li>Make sure total doors from cabinet breakdown matches your door count</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card className="shadow-lg border-0" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="bg-gradient-to-r from-primary/5 to-primary-glow/5">
              <CardTitle className="text-xl flex items-center gap-2">
                <CalcIcon className="h-5 w-5 text-primary" />
                Measurements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="totalWidth" className="text-sm font-medium text-foreground">
                    Total Overall Width
                  </Label>
                  <div className="mt-1">
                    <MeasurementInput
                      id="totalWidth"
                      value={totalWidth}
                      onChange={handleTotalWidthChange}
                      placeholder={useFractions ? "e.g. 79 1/4" : "e.g. 79.25"}
                      style={{ boxShadow: 'var(--shadow-input)' }}
                      defaultUnit={preferredUnit}
                      allowFractions={useFractions}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="doorCount" className="text-sm font-medium text-foreground">
                    Number of Doors
                  </Label>
                  <Input
                    id="doorCount"
                    type="number"
                    min="1"
                    max="50"
                    placeholder="e.g. 5"
                    value={doorCount}
                    onChange={(e) => setDoorCount(e.target.value)}
                    className="mt-1"
                    style={{ boxShadow: 'var(--shadow-input)' }}
                    aria-describedby="doorCount-description"
                  />
                </div>

                <div>
                  <Label htmlFor="cabinetCount" className="text-sm font-medium text-foreground">
                    Number of Cabinets
                  </Label>
                  <Input
                    id="cabinetCount"
                    type="number"
                    min="1"
                    max="20"
                    placeholder="e.g. 3"
                    value={cabinetCount}
                    onChange={(e) => setCabinetCount(e.target.value)}
                    className="mt-1"
                    style={{ boxShadow: 'var(--shadow-input)' }}
                    aria-describedby="cabinetCount-description"
                  />
                </div>
              </div>

              {/* Reveal Configuration */}
              <div className="space-y-4 border-t border-border/30 pt-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Label htmlFor="revealWidth" className="text-sm font-medium text-foreground">
                      Reveal Width
                    </Label>
                    <HoverCard>
                      <HoverCardTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-5 w-5 p-0 hover:bg-transparent">
                          <Info className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </Button>
                      </HoverCardTrigger>
                      <HoverCardContent className="w-80 bg-background border-border">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm">What is a Reveal?</h4>
                          <p className="text-xs text-muted-foreground">
                            A reveal is the visible gap or space between cabinet doors and the cabinet frame edges. 
                            It's typically 1/8" to 1/4" and creates visual separation between doors.
                          </p>
                          <p className="text-xs text-muted-foreground">
                            <strong>Example:</strong> A cabinet with 2 doors and 1/4" reveals would have 3 total reveals: 
                            one on each side (left/right) and one in the middle between the doors.
                          </p>
                        </div>
                      </HoverCardContent>
                    </HoverCard>
                  </div>
                  <div className="mt-1">
                    <MeasurementInput
                      id="revealWidth"
                      value={revealWidth}
                      onChange={handleRevealWidthChange}
                      placeholder={useFractions ? "e.g. 1/4" : "e.g. 0.25"}
                      style={{ boxShadow: 'var(--shadow-input)' }}
                      defaultUnit={preferredUnit}
                      allowFractions={useFractions}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="uniformReveals"
                    checked={uniformReveals}
                    onCheckedChange={(checked) => setUniformReveals(!!checked)}
                  />
                  <Label htmlFor="uniformReveals" className="text-sm font-medium text-foreground">
                    All reveals are the same width
                  </Label>
                  <HoverCard>
                    <HoverCardTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-5 w-5 p-0 hover:bg-transparent">
                        <Info className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-80 bg-background border-border">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">Uniform Reveals</h4>
                        <p className="text-xs text-muted-foreground">
                          Check this box if all your reveal gaps are the same width. This is most common in standard cabinet installations.
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Uncheck if different cabinets have different total reveal widths (less common, for custom configurations).
                        </p>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
              </div>

              {cabinets.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-foreground">Cabinet Configuration</Label>
                    <HoverCard>
                      <HoverCardTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-5 w-5 p-0 hover:bg-transparent">
                          <Info className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </Button>
                      </HoverCardTrigger>
                      <HoverCardContent className="w-80 bg-background border-border">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm">Cabinet Configuration</h4>
                          <p className="text-xs text-muted-foreground">
                            Configure each cabinet individually by setting how many doors it has and how many reveals.
                          </p>
                          <p className="text-xs text-muted-foreground">
                            <strong>Number of Reveals:</strong> Typically, a cabinet has one more reveal than the number of gaps. 
                            For example: 1 door = 2 reveals (left and right), 2 doors = 3 reveals (left, middle, right).
                          </p>
                        </div>
                      </HoverCardContent>
                    </HoverCard>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {cabinets.map((cabinet, index) => (
                      <div key={index} className="p-4 bg-secondary/50 rounded-lg border border-border/30">
                         <div className="grid grid-cols-2 gap-3 mb-3">
                           <div>
                             <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                               Cabinet {index + 1} - Doors
                             </Label>
                             <Select
                               value={cabinet.doors.toString()}
                               onValueChange={(value) => updateCabinetDoors(index, parseInt(value))}
                             >
                               <SelectTrigger className="bg-background z-50">
                                 <SelectValue placeholder="Doors" />
                               </SelectTrigger>
                               <SelectContent className="bg-background border border-border z-50">
                                 {[1, 2, 3, 4, 5, 6].map((num) => (
                                   <SelectItem key={num} value={num.toString()}>
                                     {num} door{num !== 1 ? 's' : ''}
                                   </SelectItem>
                                 ))}
                               </SelectContent>
                             </Select>
                           </div>
                           
                           {uniformReveals ? (
                             <div>
                               <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                                 Number of Reveals
                               </Label>
                               <Select
                                 value={cabinet.reveals?.toString() || "1"}
                                 onValueChange={(value) => updateCabinetReveals(index, parseInt(value))}
                               >
                                 <SelectTrigger className="bg-background z-50">
                                   <SelectValue placeholder="Reveals" />
                                 </SelectTrigger>
                                  <SelectContent className="bg-background border border-border z-50">
                                    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                                      <SelectItem key={num} value={num.toString()}>
                                        {num} reveal{num !== 1 ? 's' : ''}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                               </Select>
                             </div>
                           ) : (
                              <div>
                                <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                                  Total Cabinet Reveal
                                </Label>
                                <MeasurementInput
                                  value={cabinet.totalReveal.toString()}
                                  onChange={(displayValue, valueInInches) => updateCabinetTotalReveal(index, valueInInches)}
                                  placeholder={useFractions ? "1/4" : "0.25"}
                                  className="bg-background z-50"
                                  style={{ boxShadow: 'var(--shadow-input)' }}
                                  defaultUnit={preferredUnit}
                                  allowFractions={useFractions}
                                />
                              </div>
                           )}
                         </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={calculateWidths}
                disabled={!isInputComplete}
                className="w-full bg-gradient-to-r from-primary to-primary-glow hover:from-primary/90 hover:to-primary-glow/90 text-primary-foreground font-semibold py-3 sm:py-4 text-base min-h-[44px]"
              >
                <CalcIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                Calculate Cabinet Widths
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="shadow-lg border-0" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="bg-gradient-to-r from-accent/5 to-accent/10">
              <CardTitle className="text-xl flex items-center gap-2">
                {result?.isValid ? (
                  <CheckCircle className="h-5 w-5 text-success" />
                ) : result && !result.isValid ? (
                  <AlertTriangle className="h-5 w-5 text-warning" />
                ) : (
                  <CalcIcon className="h-5 w-5 text-muted-foreground" />
                )}
                Results
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {!result ? (
                <div className="text-center py-8 sm:py-12">
                  <CalcIcon className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Enter your measurements and click Calculate to see results
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Door Width Result */}
                  <div className="bg-gradient-to-r from-primary/5 to-primary-glow/5 p-4 sm:p-6 rounded-lg">
                    <div className="text-center">
                      <p className="text-sm sm:text-base font-medium text-muted-foreground mb-1 sm:mb-2">Door Width</p>
                      <p className="text-xl sm:text-2xl font-bold text-primary">
                        {result.doorWidth.toFixed(4)}"
                      </p>
                    </div>
                  </div>

                  {/* Validation Alert */}
                  {!result.isValid && (
                    <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg" role="alert" aria-live="polite">
                      <div className="flex items-center gap-2 text-warning">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        <span className="font-medium">Validation Error</span>
                      </div>
                      <p className="text-sm text-warning-foreground mt-1">
                        Total doors from cabinet breakdown ({result.totalDoorsFromCabinets}) does not match door count ({doorCount}).
                      </p>
                    </div>
                  )}

                  {/* Cabinet Results */}
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3">Cabinet Widths</h3>
                    <div className="space-y-3">
                       {result.cabinets.map((cabinet, index) => (
                          <div
                            key={index}
                            className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 rounded-lg border bg-secondary/30 border-border/50 gap-2 sm:gap-0"
                          >
                            <div>
                              <p className="font-medium text-foreground text-base sm:text-lg">
                                Cabinet {index + 1}
                              </p>
                              <p className="text-sm sm:text-base text-muted-foreground">
                                {cabinet.doors} doors, {cabinet.totalReveal}" total reveal
                              </p>
                            </div>
                            <div className="text-left sm:text-right w-full sm:w-auto">
                              <p className="text-lg sm:text-xl font-bold text-accent">
                                {cabinet.width.toFixed(4)}"
                              </p>
                            </div>
                          </div>
                       ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}